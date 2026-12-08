import React from 'react'

// Inline SVG paw placeholder — no external images.
export function PawPlaceholder({ label }) {
  return (
    <svg className="photo" viewBox="0 0 400 300" role="img" aria-label={label || 'animal placeholder'} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="300" fill="#e8f3ec" />
      <g fill="#2f7d4f" opacity="0.85">
        <ellipse cx="200" cy="185" rx="62" ry="48" />
        <circle cx="140" cy="110" r="26" />
        <circle cx="182" cy="88" r="26" />
        <circle cx="224" cy="88" r="26" />
        <circle cx="264" cy="110" r="26" />
      </g>
      <text x="200" y="265" textAnchor="middle" fontSize="18" fill="#5c6b5a" fontFamily="system-ui, sans-serif">
        {label || 'No photo yet'}
      </text>
    </svg>
  )
}

export function AnimalPhoto({ animal, lang }) {
  if (animal.photo) {
    return <img className="photo" src={animal.photo} alt={animalName(animal, lang)} />
  }
  return <PawPlaceholder label={lang === 'zh' ? '暂无照片' : 'No photo yet'} />
}

export function animalName(animal, lang) {
  if (lang === 'en') return animal.nameEn || animal.name
  return animal.name
}

export function animalText(animal, field, lang) {
  if (lang === 'en' && animal[`${field}En`]) return animal[`${field}En`]
  return animal[field]
}

export function StatusBadge({ status, t }) {
  const cls = status === 'available' ? 'badge-available' : status === 'pending' ? 'badge-pending' : 'badge-adopted'
  const label = status === 'available' ? t.statusAvailable : status === 'pending' ? t.statusPending : t.statusAdopted
  return <span className={`badge ${cls}`}>{label}</span>
}

export function SampleBadge({ t }) {
  return <span className="badge badge-sample">{t.sampleBadge}</span>
}
