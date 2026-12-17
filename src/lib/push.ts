import webpush from 'web-push'
import { getDb } from './mongodb'
import { toIdFilter } from './serialize'

export const PUSH_COLLECTION = 'push_subscriptions'

export type PushMessage = {
  title: string
  body: string
  url: string
}

// Регистрација је отворена, па сервер шаље само на познате push сервисе прегледача.
const PUSH_HOSTS = [
  'fcm.googleapis.com',
  'push.services.mozilla.com',
  'web.push.apple.com',
  'notify.windows.com',
]

export function isPushEndpoint(value: string) {
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      !url.port &&
      PUSH_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
    )
  } catch {
    return false
  }
}

export function vapidConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) return null
  return { publicKey, privateKey, subject: process.env.VAPID_SUBJECT || 'https://vercel.app' }
}

// Никада не баца грешку: радња тренера/администратора је већ сачувана.
// Мора да се сачека (await), јер Vercel гаси функцију чим одговор оде.
async function send(parentIds: string[] | 'ALL', message: PushMessage) {
  try {
    const vapid = vapidConfig()
    if (!vapid || (parentIds !== 'ALL' && !parentIds.length)) return

    const db = await getDb()
    const collection = db.collection(PUSH_COLLECTION)
    const subscriptions = await collection.find(parentIds === 'ALL' ? {} : { userId: { $in: parentIds } }).toArray()
    if (!subscriptions.length) return

    // Само активни родитељски налози.
    const parents = await db
      .collection('users')
      .find({ role: 'PARENT', active: { $ne: false } })
      .project({ _id: 1 })
      .toArray()
    const active = new Set(parents.map((parent) => String(parent._id)))
    const targets = subscriptions.filter((item) => active.has(String(item.userId)))

    const payload = JSON.stringify({
      ...message,
      body: message.body.length > 300 ? `${message.body.slice(0, 297)}...` : message.body,
    })

    for (let start = 0; start < targets.length; start += 50) {
      await Promise.all(
        targets.slice(start, start + 50).map(async (item) => {
          try {
            await webpush.sendNotification({ endpoint: item.endpoint, keys: item.keys }, payload, {
              vapidDetails: vapid,
              TTL: 60 * 60 * 24 * 3,
              urgency: 'high',
              timeout: 8000,
            })
          } catch (error) {
            const status = (error as { statusCode?: number }).statusCode
            if (status === 404 || status === 410) await collection.deleteOne({ _id: item._id })
            else console.error('Push није послат', status || error)
          }
        })
      )
    }
  } catch (error) {
    console.error('Push обавештења нису послата', error)
  }
}

export function pushToAllParents(message: PushMessage) {
  return send('ALL', message)
}

export function pushToParent(parentUserId: string, message: PushMessage) {
  return send([parentUserId], message)
}

export async function pushToPlayerParent(playerId: string, message: PushMessage) {
  try {
    const db = await getDb()
    const player = await db.collection('players').findOne(toIdFilter(playerId))
    if (player?.parentId) await send([String(player.parentId)], message)
  } catch (error) {
    console.error('Push обавештења нису послата', error)
  }
}
