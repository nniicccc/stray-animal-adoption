import React, { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimalPhoto, Lightbox, SampleBadge, StatusBadge, animalName, animalText } from '../components/common.jsx'
import { ageBucket, newId } from '../lib/store.js'

function ageLabel(animal, t) {
  const b = ageBucket(animal.ageYears)
  const bucket = b === 'young' ? t.ageYoung : b === 'adult' ? t.ageAdult : t.ageSenior
  const age = animal.ageYears < 1
    ? `${Math.round(animal.ageYears * 12)} ${t.monthsOld}`
    : `${animal.ageYears} ${t.yearsOld}`
  return `${age} · ${bucket}`
}

export function AnimalList({ data, t, lang, onDelete, isAdmin }) {
  const [q, setQ] = useState('')
  const [species, setSpecies] = useState('all')
  const [status, setStatus] = useState('all')
  const [age, setAge] = useState('all')
  const [size, setSize] = useState('all')
  const [lightbox, setLightbox] = useState(null)
  const openPhoto = (src, alt) => setLightbox({ src, alt })

  const filtered = useMemo(() => data.animals.filter((a) => {
    const name = animalName(a, lang).toLowerCase()
    if (q && !name.includes(q.toLowerCase()) && !a.name.toLowerCase().includes(q.toLowerCase())) return false
    if (species !== 'all' && a.species !== species) return false
    if (status !== 'all' && a.status !== status) return false
    if (age !== 'all' && ageBucket(a.ageYears) !== age) return false
    if (size !== 'all' && a.size !== size) return false
    return true
  }), [data.animals, q, species, status, age, size, lang])

  const speciesLabel = (s) => s === 'cat' ? t.speciesCat : s === 'dog' ? t.speciesDog : t.speciesOther
  const sizeLabel = (s) => s === 'small' ? t.sizeSmall : s === 'medium' ? t.sizeMedium : t.sizeLarge

  return (
    <div>
      <div className="toolbar">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} />
        <select value={species} onChange={(e) => setSpecies(e.target.value)} aria-label={t.filterSpecies}>
          <option value="all">{t.filterSpecies}：{t.all}</option>
          <option value="cat">{t.speciesCat}</option>
          <option value="dog">{t.speciesDog}</option>
          <option value="other">{t.speciesOther}</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t.filterStatus}>
          <option value="all">{t.filterStatus}：{t.all}</option>
          <option value="available">{t.statusAvailable}</option>
          <option value="pending">{t.statusPending}</option>
          <option value="adopted">{t.statusAdopted}</option>
        </select>
        <select value={age} onChange={(e) => setAge(e.target.value)} aria-label={t.filterAge}>
          <option value="all">{t.filterAge}：{t.all}</option>
          <option value="young">{t.ageYoung}</option>
          <option value="adult">{t.ageAdult}</option>
          <option value="senior">{t.ageSenior}</option>
        </select>
        <select value={size} onChange={(e) => setSize(e.target.value)} aria-label={t.filterSize}>
          <option value="all">{t.filterSize}：{t.all}</option>
          <option value="small">{t.sizeSmall}</option>
          <option value="medium">{t.sizeMedium}</option>
          <option value="large">{t.sizeLarge}</option>
        </select>
        {isAdmin && <Link className="btn" to="/animals/new">{t.addAnimal}</Link>}
      </div>

      {filtered.length === 0 && <p>{t.noResults}</p>}
      {lightbox && <Lightbox src={lightbox.src} alt={lightbox.alt} closeLabel={t.closeImage} onClose={() => setLightbox(null)} />}
      <div className="grid">
        {filtered.map((a) => (
          <article className="card" key={a.id}>
            <AnimalPhoto animal={a} lang={lang} onOpen={openPhoto} enlargeLabel={t.enlargePhoto} />
            <div className="card-body">
              <h3>{animalName(a, lang)} {a.sample && <SampleBadge t={t} />}</h3>
              <p>
                {speciesLabel(a.species)} · {a.sex === 'male' ? t.sexMale : t.sexFemale} · {sizeLabel(a.size)}
                <br />{ageLabel(a, t)} · {a.location}
              </p>
              <p><StatusBadge status={a.status} t={t} /></p>
              <p>{(lang === 'en' ? a.temperamentEn : a.temperament || []).join(' · ')}</p>
            </div>
            <div className="card-actions">
              <Link className="btn btn-small btn-secondary" to={`/animals/${a.id}`}>{t.viewDetail}</Link>
              {isAdmin && (
                <>
                  <Link className="btn btn-small btn-secondary" to={`/animals/${a.id}/edit`}>{t.edit}</Link>
                  <button className="btn btn-small btn-danger" onClick={async () => { if (window.confirm(t.confirmDelete)) { try { await onDelete(a.id) } catch (e) { window.alert(`${t.saveFailed}${e.message}`) } } }}>{t.delete}</button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export function AnimalDetail({ data, t, lang, onDelete, isAdmin }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lightbox, setLightbox] = useState(null)
  const a = data.animals.find((x) => x.id === id)
  if (!a) return <p>{t.noResults}</p>

  const speciesLabel = a.species === 'cat' ? t.speciesCat : a.species === 'dog' ? t.speciesDog : t.speciesOther
  const sizeLabel = a.size === 'small' ? t.sizeSmall : a.size === 'medium' ? t.sizeMedium : t.sizeLarge
  const boolLabel = (v) => v === true ? t.yes : v === false ? t.no : t.unknown

  return (
    <div className="detail">
      <Link to="/animals">← {t.backToList}</Link>
      <h2 style={{ marginTop: 8 }}>{animalName(a, lang)} {a.sample && <SampleBadge t={t} />}</h2>
      <AnimalPhoto animal={a} lang={lang} onOpen={(src, alt) => setLightbox({ src, alt })} enlargeLabel={t.enlargePhoto} />
      {lightbox && <Lightbox src={lightbox.src} alt={lightbox.alt} closeLabel={t.closeImage} onClose={() => setLightbox(null)} />}
      <p style={{ marginTop: 12 }}><StatusBadge status={a.status} t={t} /></p>
      <dl>
        <dt>{t.species}</dt><dd>{speciesLabel}</dd>
        <dt>{t.age}</dt><dd>{ageLabel(a, t)}</dd>
        <dt>{t.sex}</dt><dd>{a.sex === 'male' ? t.sexMale : t.sexFemale}</dd>
        <dt>{t.size}</dt><dd>{sizeLabel}</dd>
        <dt>{t.intakeDate}</dt><dd>{a.intakeDate}</dd>
        <dt>{t.location}</dt><dd>{a.location}</dd>
        <dt>{t.temperament}</dt><dd>{(lang === 'en' ? a.temperamentEn : a.temperament || []).join(' · ')}</dd>
        <dt>{t.healthNotes}</dt><dd>{animalText(a, 'healthNotes', lang)}</dd>
        <dt>{t.spayNeuter}</dt><dd>{boolLabel(a.spayNeuter)}</dd>
        <dt>{t.vaccine}</dt><dd>{boolLabel(a.vaccine)}</dd>
        <dt>{t.story}</dt><dd>{animalText(a, 'story', lang)}</dd>
      </dl>
      {isAdmin && (
        <p>
          <Link className="btn btn-secondary" to={`/animals/${a.id}/edit`}>{t.edit}</Link>{' '}
          <button className="btn btn-danger" onClick={async () => { if (window.confirm(t.confirmDelete)) { try { await onDelete(a.id); navigate('/animals') } catch (e) { window.alert(`${t.saveFailed}${e.message}`) } } }}>{t.delete}</button>
        </p>
      )}
    </div>
  )
}

const EMPTY_FORM = {
  name: '', species: 'cat', ageYears: 1, sex: 'female', size: 'medium',
  status: 'available', intakeDate: new Date().toISOString().slice(0, 10),
  location: '', temperament: '', healthNotes: '', spayNeuter: true,
  vaccine: false, story: '', photo: null, activityLevel: 'medium',
  goodWithChildren: true, goodWithPets: true,
}

export function AnimalForm({ data, t, lang, onSave, isAdmin }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = id && id !== 'new'
  const existing = editing ? data.animals.find((x) => x.id === id) : null
  const [form, setForm] = useState(() => existing
    ? { ...existing, temperament: (existing.temperament || []).join('、') }
    : { ...EMPTY_FORM })
  const [error, setError] = useState('')

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const onPhoto = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('photo', reader.result)
    reader.readAsDataURL(file)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError(t.name + ' — ' + t.required); return }
    if (!form.location.trim()) { setError(t.location + ' — ' + t.required); return }
    const record = {
      ...form,
      id: existing ? existing.id : newId('animal'),
      sample: existing ? !!existing.sample : false,
      ageYears: Number(form.ageYears) || 0,
      temperament: form.temperament.split(/[、,，]/).map((s) => s.trim()).filter(Boolean),
      temperamentEn: existing ? existing.temperamentEn : undefined,
    }
    try {
      await onSave(record)
      navigate('/animals')
    } catch (err) {
      setError(`${t.saveFailed}${err.message}`)
    }
  }

  if (!isAdmin) {
    return (
      <div>
        <h2>{editing ? t.formTitleEdit : t.formTitleAdd}</h2>
        <p>{t.adminLoginRequired}</p>
        <p><Link className="btn" to="/admin">{t.navAdmin}</Link></p>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit}>
      <h2>{editing ? t.formTitleEdit : t.formTitleAdd}</h2>
      {error && <p className="field-error">{error}</p>}
      <label>{t.name} *</label>
      <input value={form.name} onChange={(e) => set('name', e.target.value)} />
      <div className="row">
        <div>
          <label>{t.species}</label>
          <select value={form.species} onChange={(e) => set('species', e.target.value)}>
            <option value="cat">{t.speciesCat}</option>
            <option value="dog">{t.speciesDog}</option>
            <option value="other">{t.speciesOther}</option>
          </select>
        </div>
        <div>
          <label>{t.sex}</label>
          <select value={form.sex} onChange={(e) => set('sex', e.target.value)}>
            <option value="female">{t.sexFemale}</option>
            <option value="male">{t.sexMale}</option>
          </select>
        </div>
      </div>
      <div className="row">
        <div>
          <label>{t.age}</label>
          <input type="number" min="0" step="0.1" value={form.ageYears} onChange={(e) => set('ageYears', e.target.value)} />
        </div>
        <div>
          <label>{t.size}</label>
          <select value={form.size} onChange={(e) => set('size', e.target.value)}>
            <option value="small">{t.sizeSmall}</option>
            <option value="medium">{t.sizeMedium}</option>
            <option value="large">{t.sizeLarge}</option>
          </select>
        </div>
      </div>
      <div className="row">
        <div>
          <label>{t.status}</label>
          <select value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option value="available">{t.statusAvailable}</option>
            <option value="pending">{t.statusPending}</option>
            <option value="adopted">{t.statusAdopted}</option>
          </select>
        </div>
        <div>
          <label>{t.intakeDate}</label>
          <input type="date" value={form.intakeDate} onChange={(e) => set('intakeDate', e.target.value)} />
        </div>
      </div>
      <label>{t.location} *</label>
      <input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="广州市海珠区 · …" />
      <label>{t.temperament}</label>
      <input value={form.temperament} onChange={(e) => set('temperament', e.target.value)} placeholder="亲人、安静…" />
      <label>{t.healthNotes}</label>
      <textarea value={form.healthNotes} onChange={(e) => set('healthNotes', e.target.value)} />
      <label>{t.story}</label>
      <textarea value={form.story} onChange={(e) => set('story', e.target.value)} />
      <div className="row">
        <div className="checkbox-row">
          <label><input type="checkbox" checked={!!form.spayNeuter} onChange={(e) => set('spayNeuter', e.target.checked)} /> {t.spayNeuter}</label>
        </div>
        <div className="checkbox-row">
          <label><input type="checkbox" checked={!!form.vaccine} onChange={(e) => set('vaccine', e.target.checked)} /> {t.vaccine}</label>
        </div>
      </div>
      <label>{t.photo} <span className="hint">{t.photoHint}</span></label>
      <input type="file" accept="image/*" onChange={onPhoto} />
      {form.photo && <img className="photo" style={{ marginTop: 8, maxWidth: 320 }} src={form.photo} alt="" />}
      <p style={{ marginTop: 20 }}>
        <button className="btn" type="submit">{t.save}</button>{' '}
        <button className="btn btn-secondary" type="button" onClick={() => navigate('/animals')}>{t.cancel}</button>
      </p>
    </form>
  )
}
