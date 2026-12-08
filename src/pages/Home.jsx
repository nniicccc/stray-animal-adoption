import React from 'react'
import { Link } from 'react-router-dom'
import { animalName } from '../components/common.jsx'

export default function Home({ data, t, lang }) {
  const available = data.animals.filter((a) => a.status === 'available').length
  const adopted = data.animals.filter((a) => a.status === 'adopted').length
  const tnrDone = data.tnr.filter((x) => x.stage === 'returned').length
  const today = new Date().toISOString().slice(0, 10)
  const followupsDue = data.followups.filter((f) => f.status === 'pending' && f.dueDate <= today).length
  const featured = data.animals.find((a) => !a.sample && a.status === 'available' && a.photo)

  return (
    <div>
      <div className="hero">
        <div className="hero-text">
          <h1>{t.homeHeroTitle}</h1>
          <p>{t.homeHeroText}</p>
          <p>
            <Link className="btn" to="/animals">{t.homeCtaAnimals}</Link>{' '}
            <Link className="btn btn-secondary" to="/match">{t.homeCtaMatch}</Link>
          </p>
        </div>
        {featured && (
          <Link className="hero-feature" to={`/animals/${featured.id}`} aria-label={animalName(featured, lang)}>
            <img src={featured.photo} alt={animalName(featured, lang)} />
            <span className="hero-feature-caption">♥ {t.heroFeatured}：{animalName(featured, lang)}</span>
          </Link>
        )}
      </div>

      <div className="stats">
        <div className="stat"><b>{available}</b><span>{t.statAvailable}</span></div>
        <div className="stat"><b>{adopted}</b><span>{t.statAdopted}</span></div>
        <div className="stat"><b>{data.feedingPoints.length}</b><span>{t.statFeeding}</span></div>
        <div className="stat"><b>{tnrDone}</b><span>{t.statTnrDone}</span></div>
        <div className="stat"><b>{followupsDue}</b><span>{t.statFollowupsDue}</span></div>
        <div className="stat"><b>{data.animals.length}</b><span>{t.statTotal}</span></div>
      </div>

      <section>
        <h2>{t.quickLinks}</h2>
        <p>
          <Link className="btn btn-secondary" to="/animals">{t.navAnimals}</Link>{' '}
          <Link className="btn btn-secondary" to="/match">{t.navMatch}</Link>{' '}
          <Link className="btn btn-secondary" to="/volunteers">{t.navVolunteers}</Link>
        </p>
        <p className="note">{t.localNote}</p>
      </section>
    </div>
  )
}
