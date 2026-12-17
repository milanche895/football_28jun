import { createHash } from 'crypto'
import { NextResponse } from 'next/server'
import { requireNonParent, badRequest } from '@/lib/auth'

export const runtime = 'nodejs'

const ROOT_FOLDER = 'football-school'
const FOLDERS = ['news', 'supporters']
const ALLOWED_FORMATS = 'jpg,jpeg,png,webp,gif'

export async function POST(request: Request) {
  const { error } = await requireNonParent(request)
  if (error) return error

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ message: 'Cloudinary није подешен на серверу', status: 500 }, { status: 500 })
  }

  const body = await request.json()
  if (!FOLDERS.includes(body.folder)) {
    return badRequest('unknown folder')
  }

  const params = {
    allowed_formats: ALLOWED_FORMATS,
    folder: `${ROOT_FOLDER}/${body.folder}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  }
  // Cloudinary potpis: parametri sortirani po imenu + API secret, pa SHA-1.
  const toSign = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&')
  const signature = createHash('sha1').update(toSign + apiSecret).digest('hex')

  return NextResponse.json({ cloudName, fields: { ...params, api_key: apiKey, signature } })
}
