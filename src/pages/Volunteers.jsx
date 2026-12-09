import React, { useState } from 'react'
import { newId } from '../lib/store.js'

const TNR_STAGES = ['trapped', 'neutered', 'returned']

export default function Volunteers({ data, t, lang, onUpdate, isAdmin }) {
  const today = new Date().toISOString().slice(0, 10)
  const [medForm, setMedForm] = useState({ animalId: data.animals[0]?.id || '', date: today, treatment: '', vet: '', cost: '', notes: '' })

  const fedLabel = (v) => v === 'today' ? t.fedToday : v === 'yesterday' ? t.fedYesterday : t.fedOverdue
  const fedClass = (v) => v === 'overdue' ? 'badge-overdue' : v === 'today' ? 'badge-done' : 'badge-pending'
  const stageLabel = (s) => s === 'trapped' ? t.tnrTrapped : s === 'neutered' ? t.tnrNeutered : t.tnrReturned
  const animalNameById = (id) => {
    const a = data.animals.find((x) => x.id === id)
    return a ? (lang === 'en' ? (a.nameEn || a.name) : a.name) : id
  }

  const advanceTnr = async (item) => {
    const idx = TNR_STAGES.indexOf(item.stage)
    if (idx >= TNR_STAGES.length - 1) return
    try {
      await onUpdate({ ...data, tnr: data.tnr.map((x) => x.id === item.id ? { ...x, stage: TNR_STAGES[idx + 1] } : x) })
    } catch (e) { window.alert(`${t.saveFailed}${e.message}`) }
  }

  const markFollowupDone = async (item) => {
    try {
      await onUpdate({ ...data, followups: data.followups.map((x) => x.id === item.id ? { ...x, status: 'done' } : x) })
    } catch (e) { window.alert(`${t.saveFailed}${e.message}`) }
  }

  const addMedical = async (e) => {
    e.preventDefault()
    if (!medForm.treatment.trim()) return
    const rec = {
      id: newId('med'),
      animalId: medForm.animalId,
      animalName: animalNameById(medForm.animalId),
      date: medForm.date,
      treatment: medForm.treatment,
      vet: medForm.vet,
      cost: Number(medForm.cost) || 0,
      notes: medForm.notes,
    }
    try {
      await onUpdate({ ...data, medical: [rec, ...data.medical] })
      setMedForm({ ...medForm, treatment: '', vet: '', cost: '', notes: '' })
    } catch (err) { window.alert(`${t.saveFailed}${err.message}`) }
  }

  return (
    <div>
      <h2>{t.volTitle}</h2>
      <p className="note">{t.localNote}</p>

      <section>
        <h2>{t.feedingTitle}</h2>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t.feedingName}</th><th>{t.feedingArea}</th><th>{t.feedingSchedule}</th><th>{t.lastFed}</th></tr></thead>
            <tbody>
              {data.feedingPoints.map((fp) => (
                <tr key={fp.id}>
                  <td>{lang === 'en' ? (fp.nameEn || fp.name) : fp.name}</td>
                  <td>{fp.area}</td>
                  <td>{fp.schedule}</td>
                  <td><span className={`badge ${fedClass(fp.lastFed)}`}>{fedLabel(fp.lastFed)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>{t.tnrTitle}</h2>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t.animal}</th><th>{t.tnrStage}</th><th></th></tr></thead>
            <tbody>
              {data.tnr.map((item) => {
                const idx = TNR_STAGES.indexOf(item.stage)
                return (
                  <tr key={item.id}>
                    <td>{item.animalName}</td>
                    <td>
                      <span className="tnr-steps">
                        {TNR_STAGES.map((s, i) => (
                          <span key={s} className={`step${i <= idx ? ' on' : ''}`}>{stageLabel(s)}</span>
                        ))}
                      </span>
                    </td>
                    <td>
                      {isAdmin && idx < TNR_STAGES.length - 1 && (
                        <button className="btn btn-small btn-secondary" onClick={() => advanceTnr(item)}>
                          → {stageLabel(TNR_STAGES[idx + 1])}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>{t.medicalTitle}</h2>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t.medicalDate}</th><th>{t.animal}</th><th>{t.medicalTreatment}</th><th>{t.medicalVet}</th><th>{t.medicalCost}</th><th>{t.medicalNotes}</th></tr></thead>
            <tbody>
              {data.medical.map((m) => (
                <tr key={m.id}>
                  <td>{m.date}</td>
                  <td>{m.animalName}</td>
                  <td>{lang === 'en' && m.treatmentEn ? m.treatmentEn : m.treatment}</td>
                  <td>{m.vet}</td>
                  <td>¥{m.cost}</td>
                  <td>{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isAdmin && (
          <form className="form" style={{ marginTop: 16 }} onSubmit={addMedical}>
          <h3 style={{ marginTop: 0 }}>{t.addRecord}</h3>
          <div className="row">
            <div>
              <label>{t.animal}</label>
              <select value={medForm.animalId} onChange={(e) => setMedForm({ ...medForm, animalId: e.target.value })}>
                {data.animals.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label>{t.medicalDate}</label>
              <input type="date" value={medForm.date} onChange={(e) => setMedForm({ ...medForm, date: e.target.value })} />
            </div>
          </div>
          <label>{t.medicalTreatment}</label>
          <input value={medForm.treatment} onChange={(e) => setMedForm({ ...medForm, treatment: e.target.value })} />
          <div className="row">
            <div>
              <label>{t.medicalVet}</label>
              <input value={medForm.vet} onChange={(e) => setMedForm({ ...medForm, vet: e.target.value })} />
            </div>
            <div>
              <label>{t.medicalCost}</label>
              <input type="number" min="0" value={medForm.cost} onChange={(e) => setMedForm({ ...medForm, cost: e.target.value })} />
            </div>
          </div>
          <label>{t.medicalNotes}</label>
          <input value={medForm.notes} onChange={(e) => setMedForm({ ...medForm, notes: e.target.value })} />
          <p style={{ marginTop: 16 }}><button className="btn" type="submit">{t.save}</button></p>
        </form>
        )}
      </section>

      <section>
        <h2>{t.followupTitle}</h2>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>{t.followupAnimal}</th><th>{t.followupAdopter}</th><th>{t.followupDue}</th><th>{t.followupStatus}</th><th></th></tr></thead>
            <tbody>
              {data.followups.map((f) => {
                const overdue = f.status === 'pending' && f.dueDate < today
                return (
                  <tr key={f.id}>
                    <td>{f.animalName}</td>
                    <td>{lang === 'en' ? (f.adopterEn || f.adopter) : f.adopter}</td>
                    <td>{f.dueDate}</td>
                    <td>
                      <span className={`badge ${f.status === 'done' ? 'badge-done' : overdue ? 'badge-overdue' : 'badge-pending'}`}>
                        {f.status === 'done' ? t.followupDone : overdue ? t.followupOverdue : t.followupPending}
                      </span>
                    </td>
                    <td>
                      {isAdmin && f.status !== 'done' && (
                        <button className="btn btn-small btn-secondary" onClick={() => markFollowupDone(f)}>{t.markDone}</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
