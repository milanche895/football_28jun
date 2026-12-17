'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Alert, Box, Button, Paper, Typography } from '@mui/material'
import { InstallMobile, NotificationsActive } from '@mui/icons-material'
import {
  disablePush,
  enablePush,
  getPushKey,
  installStore,
  isIos,
  isStandalone,
  pushSupported,
  syncPush,
} from '../lib/pwaClient'

type Device = {
  standalone: boolean
  ios: boolean
  supported: boolean
  denied: boolean
  publicKey: string | null
  subscribed: boolean
}

// Инсталација је за све; обавештења (notifications) само за родитеље.
const InstallAppCard = ({ notifications = false }: { notifications?: boolean }) => {
  const installPrompt = useSyncExternalStore(installStore.subscribe, installStore.get, () => null)
  const [device, setDevice] = useState<Device | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const supported = notifications && pushSupported()
      const publicKey = notifications ? await getPushKey().catch(() => null) : null
      const subscribed = notifications ? await syncPush().catch(() => false) : false
      if (cancelled) return
      setDevice({
        standalone: isStandalone(),
        ios: isIos(),
        supported,
        denied: supported && Notification.permission === 'denied',
        publicKey,
        subscribed,
      })
    }
    load()
    return () => {
      cancelled = true
    }
  }, [notifications])

  if (!device) return null

  const needsInstall = !device.standalone && (Boolean(installPrompt) || device.ios)
  const toggle = async () => {
    setBusy(true)
    setError('')
    try {
      if (device.subscribed) {
        await disablePush()
        setDevice({ ...device, subscribed: false })
      } else {
        const subscribed = await enablePush(device.publicKey as string)
        setDevice({ ...device, subscribed, denied: Notification.permission === 'denied' })
      }
    } catch {
      setError('Обавештења нису укључена. Покушајте поново.')
    } finally {
      setBusy(false)
    }
  }

  const canToggle = device.supported && Boolean(device.publicKey) && !device.denied
  // На iPhone-у обавештења раде тек из инсталиране апликације.
  const iosHint = device.ios && !device.standalone

  if (!needsInstall && !canToggle && !device.denied) return null

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Typography fontWeight={700}>Апликација на телефону</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {!notifications
          ? 'Инсталирајте апликацију и отварајте је директно са почетног екрана.'
          : device.subscribed
            ? 'Обавештења о тренинзима, чланарини и поруке тренера стижу на овај уређај.'
            : 'Инсталирајте апликацију и укључите обавештења о тренинзима, чланарини и порукама тренера.'}
      </Typography>

      {iosHint && (
        <Alert severity="info" sx={{ mt: 1.5 }}>
          iPhone: отворите сајт у Safari-ју, додирните „Подели“ (квадрат са стрелицом), па „Додај на почетни
          екран“.{notifications && ' Затим отворите апликацију са почетног екрана и укључите обавештења.'}
        </Alert>
      )}
      {device.denied && (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          Обавештења су блокирана. Дозволите их у подешавањима телефона или прегледача за овај сајт.
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mt: 1.5 }}>
          {error}
        </Alert>
      )}

      <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 1.5 }}>
        {installPrompt && !device.standalone && (
          <Button variant="contained" startIcon={<InstallMobile />} onClick={() => installStore.install()}>
            Инсталирај апликацију
          </Button>
        )}
        {canToggle && !iosHint && (
          <Button
            variant={device.subscribed ? 'text' : 'contained'}
            color={device.subscribed ? 'primary' : 'secondary'}
            startIcon={device.subscribed ? undefined : <NotificationsActive />}
            onClick={toggle}
            disabled={busy}
          >
            {device.subscribed ? 'Искључи обавештења' : 'Укључи обавештења'}
          </Button>
        )}
      </Box>
    </Paper>
  )
}

export default InstallAppCard
