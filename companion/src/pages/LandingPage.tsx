import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { companionPublicUrl, isPhoneCompanionClient } from '../lib/utils'
import { useDocumentTitle } from '../components/useDocumentTitle'
import './landing.css'

const FIRMWARE_RELEASE =
  'https://github.com/NorthworkTech/Pocket/releases/tag/firmware-latest'
const REPO_URL = 'https://github.com/NorthworkTech/Pocket'
const DOCS_URL = `${REPO_URL}#readme`

const FEATURES = [
  {
    key: 'notes',
    title: 'Notes',
    body: 'Dictate on the device and edit on your phone. Pocket Cloud keeps your notes in sync.',
  },
  {
    key: 'lists',
    title: 'Lists',
    body: 'Shopping, packing, and everyday checklists that stay calm on e-ink and handy in Companion.',
  },
  {
    key: 'music',
    title: 'Music',
    body: 'Add tracks in Companion and play them on Pocket. Simple controls, no feeds.',
  },
  {
    key: 'reading',
    title: 'Reading',
    body: 'A quiet reading surface. Sync books from Companion and pick up where you left off.',
  },
] as const

function DeviceHero() {
  return (
    <div className="landing-device" aria-hidden="true">
      <div className="landing-device__glow" />
      <svg
        className="landing-device__svg"
        viewBox="0 0 320 520"
        role="img"
        focusable="false"
      >
        <defs>
          <linearGradient id="caseGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2a332e" />
            <stop offset="100%" stopColor="#1a1f1c" />
          </linearGradient>
          <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4f2ec" />
            <stop offset="100%" stopColor="#e8e4da" />
          </linearGradient>
        </defs>
        <rect x="36" y="12" width="248" height="496" rx="36" fill="url(#caseGrad)" />
        <rect x="52" y="44" width="216" height="408" rx="8" fill="url(#screenGrad)" />
        <text
          x="160"
          y="88"
          textAnchor="middle"
          fill="#1a1f1c"
          fontFamily="Fraunces, Georgia, serif"
          fontSize="22"
          fontWeight="600"
        >
          Pocket
        </text>
        <text
          x="160"
          y="118"
          textAnchor="middle"
          fill="#5c6560"
          fontFamily="Outfit, sans-serif"
          fontSize="13"
        >
          Classic
        </text>
        <g fill="none" stroke="#1a1f1c" strokeWidth="1.5">
          <rect x="78" y="150" width="52" height="52" rx="10" />
          <rect x="134" y="150" width="52" height="52" rx="10" />
          <rect x="190" y="150" width="52" height="52" rx="10" />
          <rect x="78" y="214" width="52" height="52" rx="10" />
          <rect x="134" y="214" width="52" height="52" rx="10" />
          <rect x="190" y="214" width="52" height="52" rx="10" />
        </g>
        <g fill="#1a1f1c" fontFamily="Outfit, sans-serif" fontSize="9" textAnchor="middle">
          <text x="104" y="220">Notes</text>
          <text x="160" y="220">Lists</text>
          <text x="216" y="220">Music</text>
          <text x="104" y="284">Read</text>
          <text x="160" y="284">Weather</text>
          <text x="216" y="284">Settings</text>
        </g>
        <rect x="78" y="320" width="164" height="88" rx="12" fill="#1a1f1c" opacity="0.06" />
        <text
          x="160"
          y="358"
          textAnchor="middle"
          fill="#1a1f1c"
          fontFamily="Fraunces, Georgia, serif"
          fontSize="28"
          fontWeight="500"
        >
          9:41
        </text>
        <text
          x="160"
          y="386"
          textAnchor="middle"
          fill="#5c6560"
          fontFamily="Outfit, sans-serif"
          fontSize="11"
        >
          Monday
        </text>
        <circle cx="160" cy="478" r="14" fill="#3d4a43" />
        <circle cx="278" cy="200" r="8" fill="#3d4a43" />
        <circle cx="278" cy="240" r="8" fill="#3d4a43" />
      </svg>
    </div>
  )
}

function FeatureVisual({ active }: { active: (typeof FEATURES)[number]['key'] }) {
  const panels: Record<(typeof FEATURES)[number]['key'], { label: string; lines: string[] }> = {
    notes: {
      label: 'Notes',
      lines: ['Grocery ideas', 'Call Sam after lunch', 'Weekend packing'],
    },
    lists: {
      label: 'Lists',
      lines: ['☐ Oat milk', '☐ Batteries', '☑ Boarding pass'],
    },
    music: {
      label: 'Music',
      lines: ['Now playing', 'Quiet mornings · Vol. 2', '▸  2:14  /  4:02'],
    },
    reading: {
      label: 'Reading',
      lines: ['Chapter 12', 'The page stays still.', 'Sync from Companion'],
    },
  }
  const panel = panels[active]
  return (
    <div className="landing-feature-visual" key={active}>
      <div className="landing-feature-visual__chrome">
        <span />
        <span />
        <span />
      </div>
      <p className="landing-feature-visual__label">{panel.label}</p>
      <ul>
        {panel.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}

function DownloadCompanionCta({
  className,
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  const phone = isPhoneCompanionClient()
  const label = children ?? 'Download Companion'
  if (phone) {
    return (
      <Link className={className} to="/login?mode=signup">
        {label}
        <span aria-hidden="true">→</span>
      </Link>
    )
  }
  return (
    <a className={className} href="#download">
      {label}
      <span aria-hidden="true">→</span>
    </a>
  )
}

function DownloadPanel() {
  const phone = isPhoneCompanionClient()
  const url = companionPublicUrl()
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=8&data=${encodeURIComponent(url)}`

  if (phone) {
    return (
      <div className="landing-download">
        <h2 className="landing-section__title">Download Companion</h2>
        <p className="landing-section__lede">
          Companion is the phone app for Pocket. Add it to your Home Screen, create an account, then
          link your Pocket.
        </p>
        <ol className="landing-steps">
          <li>Share → Add to Home Screen</li>
          <li>Create your Pocket Cloud account</li>
          <li>Link Pocket when it shows a QR code</li>
        </ol>
        <div className="landing-hero__ctas">
          <Link className="landing-btn landing-btn--solid landing-btn--lg" to="/login?mode=signup">
            Download Companion
            <span aria-hidden="true">→</span>
          </Link>
          <Link className="landing-btn landing-btn--soft landing-btn--lg" to="/login">
            Sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="landing-download">
      <h2 className="landing-section__title">Download Companion</h2>
      <p className="landing-section__lede">
        Companion works only on phones. Scan the QR code or open this page on your phone to install
        it.
      </p>
      <div className="landing-download__grid">
        <img
          className="landing-download__qr"
          src={qr}
          width={160}
          height={160}
          alt="QR code to open Companion on your phone"
        />
        <div className="landing-download__copy">
          <p className="landing-download__hint">Companion works only on phones.</p>
          <p className="landing-download__url">{url}</p>
          <Link className="landing-btn landing-btn--soft" to="/get-companion">
            How to install
          </Link>
        </div>
      </div>
    </div>
  )
}

export function LandingPage() {
  // On northwork.app the product page is northwork.app/pocket — Companion's root goes straight into the app.
  if (typeof window !== 'undefined' && window.location.hostname === 'northwork.app') {
    return <Navigate to="/home" replace />
  }
  return <LegacyLandingPage />
}

function LegacyLandingPage() {
  useDocumentTitle('Pocket')
  const { isAuthenticated, loading } = useAuth()
  const [feature, setFeature] = useState<(typeof FEATURES)[number]['key']>('notes')
  const [menuOpen, setMenuOpen] = useState(false)
  const phone = isPhoneCompanionClient()

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const id = window.setInterval(() => {
      setFeature((prev) => {
        const idx = FEATURES.findIndex((f) => f.key === prev)
        return FEATURES[(idx + 1) % FEATURES.length].key
      })
    }, 5000)
    return () => window.clearInterval(id)
  }, [])

  if (!loading && isAuthenticated && phone) {
    return <Navigate to="/home" replace />
  }

  const active = FEATURES.find((f) => f.key === feature) ?? FEATURES[0]

  return (
    <div className="landing">
      <nav className="landing-nav" aria-label="Marketing">
        <a className="landing-brand" href="#top">
          <span className="landing-brand__mark" aria-hidden="true" />
          <span>Pocket</span>
        </a>
        <div className="landing-nav__links">
          <a href="#shop">Shop</a>
          <a href="#features">Features</a>
          <a href="#download">Companion</a>
          <a href="#owners">Owners</a>
          <a href="#platform">Platform</a>
          <Link to="/developer">Developers</Link>
        </div>
        <div className="landing-nav__actions">
          <Link className="landing-btn landing-btn--ghost" to="/login">
            Sign in
          </Link>
          <DownloadCompanionCta className="landing-btn landing-btn--solid landing-nav__cta" />
          <button
            type="button"
            className="landing-nav__menu"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div id="landing-mobile-menu" className="landing-mobile">
          <a href="#shop" onClick={() => setMenuOpen(false)}>
            Shop
          </a>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>
          <a href="#download" onClick={() => setMenuOpen(false)}>
            Companion
          </a>
          <a href="#owners" onClick={() => setMenuOpen(false)}>
            Owners
          </a>
          <a href="#platform" onClick={() => setMenuOpen(false)}>
            Platform
          </a>
          <Link to="/developer" onClick={() => setMenuOpen(false)}>
            Developers
          </Link>
          <Link to="/login" onClick={() => setMenuOpen(false)}>
            Sign in
          </Link>
          {phone ? (
            <Link
              className="landing-btn landing-btn--solid"
              to="/login?mode=signup"
              onClick={() => setMenuOpen(false)}
            >
              Download Companion
            </Link>
          ) : (
            <a
              className="landing-btn landing-btn--solid"
              href="#download"
              onClick={() => setMenuOpen(false)}
            >
              Download Companion
            </a>
          )}
        </div>
      ) : null}

      <main id="top">
        <header className="landing-hero">
          <p className="landing-hero__brand">
            <span className="landing-hero__word" style={{ ['--i' as string]: 0 }}>
              Pocket
            </span>
          </p>
          <h1 className="landing-hero__title">
            <span className="landing-hero__word" style={{ ['--i' as string]: 1 }}>
              Calm e-ink for everyday life
            </span>
          </h1>
          <p className="landing-hero__lede">
            Notes, lists, music, and reading on the device. Use Companion on your phone to link, sync,
            and back up.
          </p>
          <div className="landing-hero__ctas">
            <DownloadCompanionCta className="landing-btn landing-btn--solid landing-btn--lg" />
            <a className="landing-btn landing-btn--soft landing-btn--lg" href="#shop">
              Shop devices
            </a>
          </div>
          {!phone ? (
            <p className="landing-hero__phone-hint">
              Companion works only on phones.
            </p>
          ) : null}
          <DeviceHero />
        </header>

        <section id="shop" className="landing-section landing-shop">
          <h2 className="landing-section__title">Shop</h2>
          <p className="landing-section__lede">
            Buy a Pocket, then download Companion on your phone. The lineup starts with Pocket
            Classic.
          </p>
          <div className="landing-shop__card">
            <div className="landing-shop__meta">
              <p className="landing-shop__eyebrow">Device</p>
              <h3>Pocket Classic</h3>
              <p>
                Calm e-ink for Notes, Lists, Music, and Reading. Works offline, with optional Pocket
                Cloud sync through Companion on your phone.
              </p>
            </div>
            <div className="landing-shop__actions">
              <p className="landing-shop__status">Checkout coming soon</p>
              <a className="landing-btn landing-btn--solid" href="#download">
                Download Companion
                <span aria-hidden="true">→</span>
              </a>
              <p className="landing-shop__note">
                The store opens here when Pocket Classic ships. Owners can use Companion and the
                official firmware below.
              </p>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section landing-features">
          <h2 className="landing-section__title">
            <span>Everyday</span> <span>tools,</span> <span>quietly</span>
          </h2>
          <p className="landing-section__lede">
            Pocket keeps useful apps close, without feeds or badges. Companion handles linking, sync,
            and everything that belongs on a phone.
          </p>
          <div className="landing-features__grid">
            <div className="landing-features__list">
              <div className="landing-features__tabs" role="tablist" aria-label="Features">
                {FEATURES.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={feature === f.key}
                    className={feature === f.key ? 'is-active' : undefined}
                    onClick={() => setFeature(f.key)}
                  >
                    {f.title}
                  </button>
                ))}
              </div>
              <div className="landing-features__desktop" role="tablist" aria-label="Features">
                {FEATURES.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={feature === f.key}
                    className={`landing-feature${feature === f.key ? ' is-active' : ''}`}
                    onClick={() => setFeature(f.key)}
                  >
                    <span className="landing-feature__title">{f.title}</span>
                    <span className="landing-feature__body">{f.body}</span>
                  </button>
                ))}
              </div>
              <p className="landing-features__mobile-body">{active.body}</p>
            </div>
            <div className="landing-features__visual">
              <FeatureVisual active={feature} />
            </div>
          </div>
        </section>

        <section id="download" className="landing-section landing-cloud">
          <DownloadPanel />
        </section>

        <section className="landing-section landing-cloud">
          <h2 className="landing-section__title">Pocket Cloud</h2>
          <p className="landing-section__lede">
            Optional sync for Notes, Lists, Music, Reading, backup, and connectors —{' '}
            <strong>$2.99 a month</strong> with a 7-day free trial. Pocket works offline without it.
            Manage everything in Companion on your phone.
          </p>
          <div className="landing-hero__ctas">
            <DownloadCompanionCta className="landing-btn landing-btn--solid landing-btn--lg" />
            <a className="landing-btn landing-btn--soft landing-btn--lg" href="#shop">
              Shop Classic
            </a>
          </div>
        </section>

        <section id="owners" className="landing-section landing-owners">
          <h2 className="landing-section__title">Owners</h2>
          <p className="landing-section__lede">
            Keep Pocket up to date with over-the-air updates when it’s online, or recover it over USB
            from the official release.
          </p>
          <div className="landing-owners__grid">
            <div className="landing-owners__item">
              <h3>Over-the-air updates</h3>
              <p>In Settings → Software update, Pocket downloads the signed update when it’s online.</p>
            </div>
            <div className="landing-owners__item">
              <h3>USB recovery</h3>
              <p>
                Download the official image and flash script from{' '}
                <a href={FIRMWARE_RELEASE} target="_blank" rel="noreferrer">
                  firmware-latest
                </a>
                .
              </p>
            </div>
            <div className="landing-owners__item">
              <h3>Companion</h3>
              <p>Linking, sync, and Pocket Cloud billing happen in Companion on your phone.</p>
            </div>
            <div className="landing-owners__item">
              <h3>Mac control</h3>
              <p>
                On a Mac,{' '}
                <Link to="/control">control Pocket</Link> to add Wi‑Fi and change settings for a linked
                Pocket.
              </p>
            </div>
          </div>
          <div className="landing-hero__ctas" style={{ marginTop: '1.75rem' }}>
            <a
              className="landing-btn landing-btn--solid landing-btn--lg"
              href={FIRMWARE_RELEASE}
              target="_blank"
              rel="noreferrer"
            >
              Official firmware and recovery
              <span aria-hidden="true">→</span>
            </a>
            <Link className="landing-btn landing-btn--soft landing-btn--lg" to="/control">
              Control from your Mac
            </Link>
            <DownloadCompanionCta className="landing-btn landing-btn--soft landing-btn--lg" />
          </div>
        </section>

        <section id="platform" className="landing-section landing-values">
          <h2 className="landing-section__title">
            <span>Source</span> <span>available,</span> <span>closed</span> <span>platform</span>
          </h2>
          <p className="landing-section__lede">
            The source is available to read. Pocket runs the software it ships with, and extensions go
            through developer review.
          </p>
          <ul className="landing-values__list">
            <li>
              <Link to="/developer" className="landing-btn landing-btn--soft">
                Developer console
              </Link>
            </li>
            <li className="landing-values__chip">
              <span aria-hidden="true">✓</span> Ready to use as shipped
            </li>
            <li className="landing-values__chip">
              <span aria-hidden="true">✓</span> Approved extensions
            </li>
            <li className="landing-values__chip">
              <span aria-hidden="true">✓</span> Official updates &amp; recovery
            </li>
          </ul>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <div className="landing-footer__brand">
            <p className="landing-footer__name">Pocket</p>
            <p>
              Calm e-ink devices for everyday life, with Companion on your phone and optional Pocket
              Cloud.
            </p>
          </div>
          <DownloadCompanionCta className="landing-btn landing-btn--paper" />
          <div className="landing-footer__cols">
            <div>
              <h3>Get started</h3>
              <ul>
                <li>
                  <a href="#download">Download Companion</a>
                </li>
                <li>
                  <a href="#shop">Shop Classic</a>
                </li>
                <li>
                  <a href="#owners">Firmware and recovery</a>
                </li>
                <li>
                  <Link to="/developer">Developer console</Link>
                </li>
                <li>
                  <a href={DOCS_URL} target="_blank" rel="noreferrer">
                    Documentation
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3>Owners</h3>
              <ul>
                <li>
                  <Link to="/control">Mac control</Link>
                </li>
                <li>
                  <Link to="/admin/">Pocket Cloud admin</Link>
                </li>
                <li>
                  <a href={FIRMWARE_RELEASE} target="_blank" rel="noreferrer">
                    Official firmware and recovery
                  </a>
                </li>
                <li>
                  <a href={REPO_URL} target="_blank" rel="noreferrer">
                    Source on GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <p className="landing-footer__copy">Pocket by Northwork</p>
          <div className="landing-footer__rings" aria-hidden="true" />
        </div>
      </footer>
    </div>
  )
}
