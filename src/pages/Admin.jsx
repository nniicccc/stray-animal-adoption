// Admin page (/admin) — the only place that signs in.
// Uses the Amplify Authenticator (email login, no sign-up: accounts are
// created in the Cognito console and added to the Admin group — see
// DEPLOY.md). The Authenticator handles the first-sign-in new-password
// step automatically. Its own styles are scoped to `amplify-*` classes and
// do not touch the site theme.
// After sign-in, an Admin can seed the cloud once (from src/data/seed.js)
// and reload data from the cloud.
import React, { useEffect, useState } from 'react'
import { Authenticator } from '@aws-amplify/ui-react'
import '@aws-amplify/ui-react/styles.css'
import { getAdminStatus, seedCloudIfEmpty } from '../lib/store.js'

function AdminPanel({ t, data, user, signOut, onReload, onAuthChange }) {
  const [admin, setAdmin] = useState({ signedIn: true, email: user?.signInDetails?.loginId || user?.username, isAdmin: false })
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    getAdminStatus().then((a) => { if (alive) { setAdmin(a); onAuthChange() } }).catch(() => {})
    return () => { alive = false }
  }, [])

  const onSeed = async () => {
    setBusy(true)
    setStatus('')
    try {
      const res = await seedCloudIfEmpty()
      if (res.seeded) {
        setStatus(`${t.adminSeedDone} (${Object.entries(res.counts).map(([k, v]) => `${k}: ${v}`).join(', ')})`)
        await onReload()
      } else {
        setStatus(`${t.adminSeedExists} (${res.reason})`)
      }
    } catch (e) {
      setStatus(`${t.saveFailed}${e.message}`)
    } finally {
      setBusy(false)
    }
  }

  const onRefresh = async () => {
    setBusy(true)
    try { await onReload() } finally { setBusy(false) }
  }

  return (
    <div>
      <h2>{t.adminTitle}</h2>
      <p>{t.adminIntro}</p>
      <p>{t.adminSignedInAs}{admin.email}</p>
      {admin.isAdmin ? (
        <p>{t.adminIsAdmin}</p>
      ) : (
        <p className="field-error">{t.adminNotAdmin}</p>
      )}
      <p>
        {t.adminCloudCounts}
        {data.animals.length} {t.statTotal} · {data.feedingPoints.length} {t.statFeeding} · {data.tnr.length} TNR · {data.medical.length} {t.medicalTitle} · {data.followups.length} {t.followupTitle}
      </p>
      {admin.isAdmin && (
        <p>
          <button className="btn" onClick={onSeed} disabled={busy}>
            {busy ? t.adminSeeding : t.adminSeed}
          </button>{' '}
          <button className="btn btn-secondary" onClick={onRefresh} disabled={busy}>{t.adminReload}</button>
        </p>
      )}
      {admin.isAdmin && <p className="note">{t.adminSeedHint}</p>}
      {status && <p>{status}</p>}
      <p><button className="btn btn-secondary" onClick={signOut}>{t.adminSignOut}</button></p>
    </div>
  )
}

export default function Admin({ t, data, onReload, onAuthChange }) {
  return (
    <Authenticator loginMechanisms={['email']} hideSignUp>
      {({ signOut, user }) => (
        <AdminPanel t={t} data={data} user={user} signOut={signOut} onReload={onReload} onAuthChange={onAuthChange} />
      )}
    </Authenticator>
  )
}
