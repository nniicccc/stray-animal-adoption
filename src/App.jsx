import React, { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import { getStrings } from './i18n.js'
import {
  loadCache, loadData, writeCache,
  upsertAnimalRecord, deleteAnimalRecord, syncVolunteerData,
  getAdminStatus,
} from './lib/store.js'
import Home from './pages/Home.jsx'
import { AnimalDetail, AnimalForm, AnimalList } from './pages/Animals.jsx'
import Matching from './pages/Matching.jsx'
import Volunteers from './pages/Volunteers.jsx'
// Admin is lazy-loaded: the Authenticator + its styles (~400 KB) only
// download when someone opens /admin; public pages stay light.
const Admin = lazy(() => import('./pages/Admin.jsx'))

function PawIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#ffffff" opacity="0.18" />
      <g fill="#ffffff">
        <ellipse cx="32" cy="42" rx="11" ry="8" />
        <circle cx="22" cy="26" r="7" />
        <circle cx="42" cy="26" r="7" />
        <circle cx="15" cy="18" r="4" />
        <circle cx="29" cy="16" r="4" />
        <circle cx="35" cy="16" r="4" />
        <circle cx="49" cy="18" r="4" />
      </g>
    </svg>
  )
}

export default function App() {
  // Instant first paint from the localStorage read cache; the cloud refresh
  // (loadData) replaces it on mount. The cloud is the source of truth.
  const [data, setData] = useState(() => loadCache())
  const [lang, setLang] = useState(() => localStorage.getItem('saa-lang') || 'zh')
  const [admin, setAdmin] = useState({ signedIn: false, email: null, isAdmin: false })
  const t = getStrings(lang)

  useEffect(() => { localStorage.setItem('saa-lang', lang) }, [lang])
  useEffect(() => { writeCache(data) }, [data])

  useEffect(() => {
    let alive = true
    loadData().then((d) => { if (alive) setData(d) }).catch(() => {})
    getAdminStatus().then((a) => { if (alive) setAdmin(a) }).catch(() => {})
    return () => { alive = false }
  }, [])

  const refreshAdmin = async () => {
    try { setAdmin(await getAdminStatus()) } catch { /* stays signed-out */ }
  }

  const reloadData = async () => {
    const d = await loadData()
    setData(d)
    return d
  }

  // Writes go to the cloud first and only update local state on success,
  // so the UI can never show an edit the backend rejected.
  const upsertAnimal = async (record) => {
    const isNew = !data.animals.some((a) => a.id === record.id)
    const saved = await upsertAnimalRecord(record, isNew)
    setData((d) => ({
      ...d,
      animals: d.animals.some((a) => a.id === saved.id)
        ? d.animals.map((a) => (a.id === saved.id ? saved : a))
        : [saved, ...d.animals],
    }))
  }
  const deleteAnimal = async (id) => {
    await deleteAnimalRecord(id)
    setData((d) => ({ ...d, animals: d.animals.filter((a) => a.id !== id) }))
  }
  const updateVolunteers = async (next) => {
    await syncVolunteerData(data, next)
    setData(next)
  }

  const hasReal = data.animals.some((a) => !a.sample)
  const allSample = data.animals.length > 0 && !hasReal

  return (
    <BrowserRouter>
      <header className="header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <PawIcon />
            <span>{t.appName}<small>{t.appTagline}</small></span>
          </Link>
          <nav className="nav" aria-label="main">
            <NavLink to="/" end>{t.navHome}</NavLink>
            <NavLink to="/animals">{t.navAnimals}</NavLink>
            <NavLink to="/match">{t.navMatch}</NavLink>
            <NavLink to="/volunteers">{t.navVolunteers}</NavLink>
            <NavLink to="/admin">{t.navAdmin}</NavLink>
          </nav>
          <button className="lang-btn" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>
            {lang === 'zh' ? 'EN / English' : '中文 / Chinese'}
          </button>
        </div>
      </header>
      <div className="banner">
        <div className="container">
          <span aria-hidden="true">!</span>
          <span>{allSample ? t.sampleBanner : t.mixedBanner}</span>
        </div>
      </div>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home data={data} t={t} lang={lang} />} />
          <Route path="/animals" element={<AnimalList data={data} t={t} lang={lang} onDelete={deleteAnimal} isAdmin={admin.isAdmin} />} />
          <Route path="/animals/new" element={<AnimalForm data={data} t={t} lang={lang} onSave={upsertAnimal} isAdmin={admin.isAdmin} />} />
          <Route path="/animals/:id" element={<AnimalDetail data={data} t={t} lang={lang} onDelete={deleteAnimal} isAdmin={admin.isAdmin} />} />
          <Route path="/animals/:id/edit" element={<AnimalForm data={data} t={t} lang={lang} onSave={upsertAnimal} isAdmin={admin.isAdmin} />} />
          <Route path="/match" element={<Matching data={data} t={t} lang={lang} />} />
          <Route path="/volunteers" element={<Volunteers data={data} t={t} lang={lang} onUpdate={updateVolunteers} isAdmin={admin.isAdmin} />} />
          <Route path="/admin" element={<Suspense fallback={<p>{t.adminTitle}…</p>}><Admin t={t} lang={lang} data={data} onReload={reloadData} onAuthChange={refreshAdmin} /></Suspense>} />
          <Route path="*" element={<Home data={data} t={t} lang={lang} />} />
        </Routes>
      </main>
      <footer className="footer">{t.footerNote}</footer>
    </BrowserRouter>
  )
}
