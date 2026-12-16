import { useState } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { api, fmtDate, fullName } from '../api.js'
import { useList } from '../useList.js'
import { useAuth } from '../auth.js'

const EMPTY = { patientId: '', doctorId: '', date: '', time: '', reason: '' }
const STATUSES = ['prévu', 'terminé', 'annulé']

export default function Appointments() {
  const user = useAuth()
  const { items: appointments, error, setError, reload } = useList('/appointments')
  const { items: patients } = useList('/patients')
  const { items: doctors } = useList('/doctors')
  const [form, setForm] = useState(null)
  const [filter, setFilter] = useState('tous')

  const run = async (fn) => {
    try { await fn(); setError('') } catch (e) { setError(e.message) }
  }

  const save = (e) => {
    e.preventDefault()
    run(async () => { await api.post('/appointments', form); setForm(null); await reload() })
  }

  const setStatus = (a, status) => run(async () => { await api.patch(`/appointments/${a._id}`, { status }); await reload() })

  const remove = (a) => {
    if (!confirm('Supprimer ce rendez-vous ?')) return
    run(async () => { await api.del(`/appointments/${a._id}`); await reload() })
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const shown = appointments.filter((a) => filter === 'tous' || a.status === filter)

  return (
    <>
      <header className="page-head">
        <h1>Rendez-vous</h1>
        <button className="primary" onClick={() => setForm({ ...EMPTY, doctorId: user.doctorId || '' })}><Plus size={16} /> Nouveau rendez-vous</button>
      </header>
      {error && <p className="error">{error}</p>}

      {form && (
        <form className="card form" onSubmit={save}>
          <div className="form-title">
            <h2>Nouveau rendez-vous</h2>
            <button type="button" className="icon" onClick={() => setForm(null)}><X size={18} /></button>
          </div>
          <div className="grid">
            <label>Patient *
              <select required value={form.patientId} onChange={set('patientId')}>
                <option value="">Choisir…</option>
                {patients.map((p) => <option key={p._id} value={p._id}>{fullName(p)}</option>)}
              </select>
            </label>
            <label>Médecin *
              <select required value={form.doctorId} onChange={set('doctorId')}>
                <option value="">Choisir…</option>
                {doctors.map((d) => <option key={d._id} value={d._id}>{d.name} — {d.specialty}</option>)}
              </select>
            </label>
            <label>Date *<input type="date" required value={form.date} onChange={set('date')} /></label>
            <label>Heure *<input type="time" required value={form.time} onChange={set('time')} /></label>
            <label className="wide">Motif<input value={form.reason} onChange={set('reason')} /></label>
          </div>
          <button className="primary">Enregistrer</button>
        </form>
      )}

      <div className="chips">
        {['tous', ...STATUSES].map((s) => (
          <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Date</th><th>Patient</th><th>Médecin</th><th>Motif</th><th>Statut</th><th /></tr></thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a._id}>
                <td><strong>{fmtDate(a.date)}</strong> <small>{a.time}</small></td>
                <td>{fullName(a.patientId)}</td>
                <td>{a.doctorId?.name ?? 'Médecin supprimé'}</td>
                <td>{a.reason || '—'}</td>
                <td>
                  <select className={`status s-${a.status}`} value={a.status} onChange={(e) => setStatus(a, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="actions">
                  <button className="icon danger" title="Supprimer" onClick={() => remove(a)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="muted">Aucun rendez-vous.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
