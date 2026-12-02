import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../components/useDocumentTitle'
import { WordMark } from '../components/WordMark'

/**
 * Honest scaffold for the closed-platform developer path.
 * Submission / approval UI is not shipping yet — this page describes the model.
 */
export function DeveloperPage() {
  useDocumentTitle('Developer')

  return (
    <div className="page stack" style={{ maxWidth: '36rem', paddingTop: '2.5rem' }}>
      <WordMark to="/" />
      <div className="stack-sm">
        <h1>Developer console</h1>
        <p className="muted">
          Pocket is source-available on a <strong>closed platform</strong>: it runs the software it
          ships with. Other operating systems and custom firmware aren't supported.
        </p>
      </div>

      <div className="panel stack">
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Approved tweaks</h2>
        <p className="muted" style={{ margin: 0 }}>
          Extensions and device tweaks are submitted by developers and reviewed before they reach
          Pocket.
        </p>
        <ul className="muted" style={{ margin: 0, paddingLeft: '1.2rem' }}>
          <li>Describe the change and where it runs (Companion, Pocket Cloud, or Pocket)</li>
          <li>Submit it for review from this console (coming soon)</li>
          <li>Ship it to Pocket once it's approved</li>
        </ul>
      </div>

      <div className="panel stack" role="status">
        <p style={{ margin: 0, fontWeight: 600 }}>Submissions are coming soon</p>
        <p className="muted" style={{ margin: 0 }}>
          Review isn't available yet. Pocket software updates still come only from the official{' '}
          <code>firmware-latest</code> release over the air.
        </p>
      </div>

      <div className="actions-row">
        <Link className="btn btn-primary" to="/">
          Back to Pocket
        </Link>
        <a
          className="btn btn-ghost"
          href="https://github.com/NorthworkTech/Pocket"
          target="_blank"
          rel="noreferrer"
        >
          View source
        </a>
        <Link className="btn btn-ghost" to="/login?return_to=%2Fadmin%2F">
          Pocket Cloud admin
        </Link>
      </div>
    </div>
  )
}
