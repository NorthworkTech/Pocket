import { type FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, isNetworkError } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { Device } from '../lib/types'
import { relativeTime, sanitizeDeviceName, sanitizeLockMessage, validateDeviceName } from '../lib/utils'
import { ErrorState } from '../components/ErrorState'
import { useDocumentTitle } from '../components/useDocumentTitle'
import { PageHeader, SkeletonList } from '../components/ui'
import { PocketMark } from '../components/WordMark'
import { FindMyPocket } from '../components/FindMyPocket'
import { HomeOrderEditor } from '../components/HomeOrderEditor'

const PARENTAL_APPS: { id: string; label: string }[] = [
  { id: 'notes', label: 'Notes' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'clock', label: 'Clock' },
  { id: 'pass', label: 'Pass' },
  { id: 'weather', label: 'Weather' },
  { id: 'music', label: 'Music' },
]

function isOnline(lastSeen: string | null | undefined): boolean {
  if (!lastSeen) return false
  return Date.now() - new Date(lastSeen).getTime() < 1000 * 60 * 15
}

export function DeviceDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { isEntitled } = useAuth()
  const [device, setDevice] = useState<Device | null>(null)
  const [name, setName] = useState('')
  const [lockMessage, setLockMessage] = useState('')
  const [volume, setVolume] = useState(80)
  const [brightness, setBrightness] = useState(50)
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmUnlink, setConfirmUnlink] = useState(false)
  const [gated, setGated] = useState<string[]>([])
  const [hidePassShare, setHidePassShare] = useState(false)
  const [blockConnectors, setBlockConnectors] = useState(false)
  const [wifiSsid, setWifiSsid] = useState('')
  const [wifiPassword, setWifiPassword] = useState('')

  useDocumentTitle(device?.device_name || 'Pocket Classic')

  async function load() {
    setError(null)
    try {
      const d = await api.getDevice(id)
      setDevice(d)
      setName(d.device_name || 'Pocket')
      setLockMessage(d.lock_message || '')
      setVolume(typeof d.volume_percent === 'number' ? d.volume_percent : 80)
      setBrightness(typeof d.brightness_percent === 'number' ? d.brightness_percent : 50)
      try {
        const p = await api.getDeviceParental(id)
        setGated(p.parental?.pin_gated_apps || [])
        setHidePassShare(Boolean(p.parental?.hide_pass_share))
        setBlockConnectors(Boolean(p.parental?.block_connectors))
      } catch {
        /* parental optional if older API */
      }
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError('Something went wrong. Try again.')
    }
  }

  useEffect(() => {
    void load()
  }, [id])

  async function onSave(e: FormEvent) {
    e.preventDefault()
    const validation = validateDeviceName(name)
    if (validation) {
      setError(validation)
      return
    }
    setBusy(true)
    setError(null)
    setMsg(null)
    try {
      const d = await api.updateDevice(id, { device_name: name.trim() })
      setDevice({ ...d, last_seen_at: d.last_seen_at ?? device?.last_seen_at ?? null })
      setMsg('Name saved. Pocket picks up the new name on its next check-in.')
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function onSaveLockMessage(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setMsg(null)
    try {
      const d = await api.updateDevice(id, { lock_message: lockMessage.trim() })
      setDevice({ ...d, last_seen_at: d.last_seen_at ?? device?.last_seen_at ?? null })
      setLockMessage(d.lock_message || '')
      setMsg('Lock message saved. Pocket picks it up on its next check-in.')
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function onSaveVolumeBrightness() {
    setBusy(true)
    setError(null)
    setMsg(null)
    try {
      const d = await api.updateDevice(id, { volume_percent: volume, brightness_percent: brightness })
      setDevice({ ...d, last_seen_at: d.last_seen_at ?? device?.last_seen_at ?? null })
      setVolume(typeof d.volume_percent === 'number' ? d.volume_percent : volume)
      setBrightness(typeof d.brightness_percent === 'number' ? d.brightness_percent : brightness)
      setMsg('Saved. Pocket applies volume and brightness at its next check-in. You can also change them in Settings on Pocket.')
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function onSaveParental(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setMsg(null)
    try {
      await api.updateDeviceParental(id, {
        pin_gated_apps: gated,
        hide_pass_share: hidePassShare,
        block_connectors: blockConnectors,
      })
      setMsg('Parental controls saved. Pocket applies them when online.')
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError("Couldn't save parental controls.")
    } finally {
      setBusy(false)
    }
  }

  async function onQueueWifi(e: FormEvent) {
    e.preventDefault()
    if (!wifiSsid.trim()) {
      setError('Enter a network name.')
      return
    }
    setBusy(true)
    setError(null)
    setMsg(null)
    try {
      await api.queueDeviceWifi(id, { ssid: wifiSsid.trim(), password: wifiPassword })
      setMsg("Wi‑Fi sent. Pocket adds it within about a minute while it's online.")
      setWifiSsid('')
      setWifiPassword('')
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError("Couldn't send Wi‑Fi.")
    } finally {
      setBusy(false)
    }
  }

  async function onUnlink() {
    setBusy(true)
    setError(null)
    try {
      await api.unlinkDevice(id)
      setMsg('Device unlinked.')
      navigate('/devices', { replace: true })
    } catch (err) {
      if (isNetworkError(err)) setError("You're offline or the server is unreachable.")
      else setError('Something went wrong. Try again.')
    } finally {
      setBusy(false)
      setConfirmUnlink(false)
    }
  }

  const online = device ? isOnline(device.last_seen_at) : false
  const statusLabel = !device
    ? ''
    : [
        'Linked',
        online ? 'Online' : 'Offline',
        isEntitled ? 'Pocket Cloud active' : 'Pocket Cloud inactive',
      ].join(' · ')

  return (
    <div className="page stack">
      <PageHeader title={device?.device_name || 'Pocket'} back={{ to: '/devices', label: 'Your Pocket' }} />

      {error ? (
        error.includes('unreachable') ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : (
          <p role="alert" className="muted">
            {error}
          </p>
        )
      ) : null}
      {msg ? <p className="badge badge--accent">{msg}</p> : null}

      {!device ? (
        <SkeletonList rows={2} />
      ) : (
        <>
          <div className="device-card">
            <div className="device-card__art">
              <PocketMark size={22} />
            </div>
            <div className="device-card__body">
              <span className="device-card__name">{statusLabel}</span>
              <span className="device-card__meta">
                {device.last_seen_at
                  ? `Last seen ${relativeTime(device.last_seen_at)}`
                  : 'Waiting for Pocket to check in over Wi‑Fi'}
              </span>
            </div>
          </div>

          <FindMyPocket deviceId={id} online={online} lastSeen={device.last_seen_at} />

          <form className="panel stack" onSubmit={(e) => void onSave(e)}>
            <div className="field">
              <label htmlFor="device_name">Device name</label>
              <input
                id="device_name"
                value={name}
                maxLength={20}
                onChange={(e) => setName(sanitizeDeviceName(e.target.value))}
              />
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                {name.length}/20
              </span>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Save name
            </button>
          </form>

          <form className="panel stack" onSubmit={(e) => void onSaveLockMessage(e)}>
            <div className="field">
              <label htmlFor="lock_message">Lock screen message (optional)</label>
              <input
                id="lock_message"
                value={lockMessage}
                maxLength={40}
                placeholder="e.g. Emma's Pocket"
                onChange={(e) => setLockMessage(sanitizeLockMessage(e.target.value))}
              />
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                {lockMessage.length}/40 · Shown at the foot of the lock/sleep screen. Leave blank for none.
              </span>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Save lock message
            </button>
          </form>

          <div className="panel stack">
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Volume &amp; brightness</h2>
            <p className="muted" style={{ margin: 0 }}>
              The same settings as Settings on Pocket.
            </p>
            <div className="field">
              <label htmlFor="volume_percent">Speaker volume — {volume}%</label>
              <input
                id="volume_percent"
                type="range"
                min={0}
                max={100}
                step={10}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label htmlFor="brightness_percent">Display brightness — {brightness}%</label>
              <input
                id="brightness_percent"
                type="range"
                min={0}
                max={100}
                step={10}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
              />
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                Lower is darker with more contrast. Higher is lighter.
              </span>
            </div>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void onSaveVolumeBrightness()}>
              Save volume &amp; brightness
            </button>
          </div>

          <HomeOrderEditor
            device={device}
            onSaved={(d) => setDevice({ ...d, last_seen_at: d.last_seen_at ?? device.last_seen_at ?? null })}
          />

          <form className="panel stack" onSubmit={(e) => void onQueueWifi(e)}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Add a Wi‑Fi network</h2>
            <p className="muted" style={{ margin: 0 }}>
              Pocket Classic must already be online. Companion sends the network through Pocket Cloud.
            </p>
            <div className="field">
              <label htmlFor="wifi_ssid">Network name</label>
              <input
                id="wifi_ssid"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="Home or hotspot name"
              />
            </div>
            <div className="field">
              <label htmlFor="wifi_password">Password</label>
              <input
                id="wifi_password"
                type="password"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              Send to Pocket
            </button>
            <Link className="btn btn-block" to={`/link?add=1&device=${encodeURIComponent(id)}`}>
              Set up with Link instead
            </Link>
          </form>

          <form className="panel stack" onSubmit={(e) => void onSaveParental(e)}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Parental controls</h2>
            <p className="muted" style={{ margin: 0 }}>
              Require the on-device PIN before opening selected apps. The PIN never leaves Pocket.
            </p>
            {PARENTAL_APPS.map((app) => (
              <label key={app.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={gated.includes(app.id)}
                  onChange={(e) => {
                    setGated((prev) =>
                      e.target.checked ? [...prev, app.id] : prev.filter((x) => x !== app.id),
                    )
                  }}
                />
                Require PIN for {app.label}
              </label>
            ))}
            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={hidePassShare}
                onChange={(e) => setHidePassShare(e.target.checked)}
              />
              Hide sharing for passes
            </label>
            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={blockConnectors}
                onChange={(e) => setBlockConnectors(e.target.checked)}
              />
              Block connectors in Companion
            </label>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Save parental controls
            </button>
          </form>

          {!confirmUnlink ? (
            <button type="button" className="btn btn-danger" onClick={() => setConfirmUnlink(true)}>
              Unlink device
            </button>
          ) : (
            <div className="panel stack">
              <p>Unlink this Pocket from your account? Notes already on Pocket stay there.</p>
              <div className="actions-row">
                <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void onUnlink()}>
                  Unlink
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setConfirmUnlink(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
