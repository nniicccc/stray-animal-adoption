import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { DEDUCTIONS, WEIGHTS, rankAnimals } from '../lib/matching.js'
import { SampleBadge, StatusBadge, animalName } from '../components/common.jsx'

const REASON_LABELS = {
  zh: {
    species: '种类偏好相符', age: '年龄偏好相符', size: '体型偏好相符',
    activity: '活动量偏好相符', housing: '住房条件适合该动物',
    experience: '养宠经验与该动物需求相符',
    children: '家中有小孩，但该动物不适合与小孩同住',
    otherPets: '家中有其他宠物，但该动物不适合与其他宠物同住',
    hoursAwayActivity: '每天离家 8 小时以上，而该动物活动量大、需要陪伴',
    hoursAwayYoung: '每天离家 8 小时以上，而该动物是幼年、需要频繁照料',
    sharedLargeDog: '合租/宿舍环境不适合大型犬',
  },
  en: {
    species: 'Species preference matches', age: 'Age preference matches', size: 'Size preference matches',
    activity: 'Activity preference matches', housing: 'Housing fits this animal',
    experience: 'Experience fits this animal’s needs',
    children: 'Children at home, but this animal is not good with children',
    otherPets: 'Other pets at home, but this animal is not good with other pets',
    hoursAwayActivity: 'Away 8+ h/day while this animal is high-activity and needs company',
    hoursAwayYoung: 'Away 8+ h/day while this animal is young and needs frequent care',
    sharedLargeDog: 'Shared housing is not suitable for a large dog',
  },
}

export default function Matching({ data, t, lang }) {
  const [answers, setAnswers] = useState({
    species: 'any', age: 'any', size: 'any', activity: 'any',
    housing: 'apartment', homeSize: 60, experience: 'none',
    hoursAway: 8, children: false, otherPets: false,
  })
  const [results, setResults] = useState(null)
  const labels = REASON_LABELS[lang] || REASON_LABELS.zh

  const set = (key, value) => setAnswers((a) => ({ ...a, [key]: value }))

  const run = (e) => {
    e.preventDefault()
    setResults(rankAnimals(data.animals, answers))
  }

  return (
    <div>
      <h2>{t.matchTitle}</h2>
      <p>{t.matchIntro}</p>
      <form className="form" onSubmit={run}>
        <label>{t.prefSpecies}</label>
        <select value={answers.species} onChange={(e) => set('species', e.target.value)}>
          <option value="any">{t.noPreference}</option>
          <option value="cat">{t.speciesCat}</option>
          <option value="dog">{t.speciesDog}</option>
          <option value="other">{t.speciesOther}</option>
        </select>
        <div className="row">
          <div>
            <label>{t.prefAge}</label>
            <select value={answers.age} onChange={(e) => set('age', e.target.value)}>
              <option value="any">{t.noPreference}</option>
              <option value="young">{t.ageYoung}</option>
              <option value="adult">{t.ageAdult}</option>
              <option value="senior">{t.ageSenior}</option>
            </select>
          </div>
          <div>
            <label>{t.prefSize}</label>
            <select value={answers.size} onChange={(e) => set('size', e.target.value)}>
              <option value="any">{t.noPreference}</option>
              <option value="small">{t.sizeSmall}</option>
              <option value="medium">{t.sizeMedium}</option>
              <option value="large">{t.sizeLarge}</option>
            </select>
          </div>
        </div>
        <label>{t.activityPref}</label>
        <select value={answers.activity} onChange={(e) => set('activity', e.target.value)}>
          <option value="any">{t.noPreference}</option>
          <option value="low">{t.activityLow}</option>
          <option value="medium">{t.activityMedium}</option>
          <option value="high">{t.activityHigh}</option>
        </select>
        <div className="row">
          <div>
            <label>{t.housingType}</label>
            <select value={answers.housing} onChange={(e) => set('housing', e.target.value)}>
              <option value="apartment">{t.housingApartment}</option>
              <option value="house">{t.housingHouse}</option>
              <option value="shared">{t.housingShared}</option>
            </select>
          </div>
          <div>
            <label>{t.homeSize}</label>
            <input type="number" min="10" max="500" value={answers.homeSize} onChange={(e) => set('homeSize', e.target.value)} />
          </div>
        </div>
        <div className="row">
          <div>
            <label>{t.experience}</label>
            <select value={answers.experience} onChange={(e) => set('experience', e.target.value)}>
              <option value="none">{t.expNone}</option>
              <option value="some">{t.expSome}</option>
              <option value="lots">{t.expLots}</option>
            </select>
          </div>
          <div>
            <label>{t.hoursAway}</label>
            <input type="number" min="0" max="24" value={answers.hoursAway} onChange={(e) => set('hoursAway', e.target.value)} />
          </div>
        </div>
        <div className="row">
          <div className="checkbox-row">
            <label><input type="checkbox" checked={answers.children} onChange={(e) => set('children', e.target.checked)} /> {t.children}</label>
          </div>
          <div className="checkbox-row">
            <label><input type="checkbox" checked={answers.otherPets} onChange={(e) => set('otherPets', e.target.checked)} /> {t.otherPets}</label>
          </div>
        </div>
        <p style={{ marginTop: 20 }}><button className="btn" type="submit">{t.runMatch}</button></p>
      </form>

      {results && (
        <section style={{ marginTop: 28 }}>
          <h2>{t.matchResults} ({results.length})</h2>
          {results.length === 0 && <p>{t.noAvailable}</p>}
          {results.map(({ animal, score, reasons }) => (
            <div className="result" key={animal.id}>
              <div className="result-head">
                <h3 style={{ margin: 0 }}>
                  <Link to={`/animals/${animal.id}`}>{animalName(animal, lang)}</Link>{' '}
                  {animal.sample && <SampleBadge t={t} />} <StatusBadge status={animal.status} t={t} />
                </h3>
                <b>{t.matchScore}: {score}%</b>
              </div>
              <div className="score-bar"><i style={{ width: `${score}%` }} /></div>
              <ul className="reasons">
                {reasons.filter((r) => r.points !== 0).map((r) => (
                  <li key={r.key}>{r.points > 0 ? '+' : ''}{r.points} — {labels[r.key]}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <div className="weights">
        <h3 style={{ marginTop: 0 }}>{t.weightsTitle}</h3>
        <table>
          <tbody>
            {WEIGHTS.map((w) => (
              <tr key={w.key}><td>{labels[w.key]}</td><td>+{w.points}</td></tr>
            ))}
            {DEDUCTIONS.map((w) => (
              <tr key={w.key}><td>{labels[w.key]}</td><td>{w.points}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="note">{t.weightsNote}</p>
      </div>
    </div>
  )
}
