import { useState } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { api, fmtDate, fullName } from '../api.js'
import { useList } from '../useList.js'
import { useAuth } from '../auth.js'

const EMPTY_MED = { name: '', dosage: '', duration: '' }
const EMPTY = { patientId: '', doctorId: '', medications: [EMPTY_MED] }

export default function Prescriptions() {
  const user = useAuth()
  const { items: prescriptions, error, setError, reload } = useList('/prescriptions')
  const { items: patients } = useList('/patients')
  const { items: doctors } = useList('/doctors')
  const [form, setForm] = useState(null)

  const run = async (fn) => {
    try { await fn(); setError('') } catch (e) { setError(e.message) }
  }

  const save = (e) => {
    e.preventDefault()
    run(async () => { await api.post('/prescriptions', form); setForm(null); await reload() })
  }

  const remove = (p) => {
    if (!confirm('Supprimer cette ordonnance ?')) return
    run(async () => { await api.del(`/prescriptions/${p._id}`); await reload() })
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const setMed = (i, k) => (e) =>
    setForm({ ...form, medications: form.medications.map((m, j) => (j === i ? { ...m, [k]: e.target.value } : m)) })
  const addMed = () => setForm({ ...form, medications: [...form.medications, EMPTY_MED] })
  const delMed = (i) => setForm({ ...form, medications: form.medications.filter((_, j) => j !== i) })

  return (
    <>
      <header className="page-head">
        <h1>Ordonnances</h1>
        <button className="primary" onClick={() => setForm({ ...EMPTY, doctorId: user.doctorId || '' })}><Plus size={16} /> Nouvelle ordonnance</button>
      </header>
      {error && <p className="error">{error}</p>}

      {form && (
        <form className="card form" onSubmit={save}>
          <div className="form-title">
            <h2>Nouvelle ordonnance</h2>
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
                {doctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </label>
          </div>
          <h3>Médicaments</h3>
          {form.medications.map((m, i) => (
            <div key={i} className="inline-form">
              <input required placeholder="Nom *" value={m.name} onChange={setMed(i, 'name')} />
              <input placeholder="Posologie" value={m.dosage} onChange={setMed(i, 'dosage')} />
              <input placeholder="Durée" value={m.duration} onChange={setMed(i, 'duration')} />
              <button type="button" className="icon danger" disabled={form.medications.length === 1} onClick={() => delMed(i)}><Trash2 size={16} /></button>
            </div>
          ))}
          <div className="actions">
            <button type="button" onClick={addMed}><Plus size={16} /> Médicament</button>
            <button className="primary">Enregistrer</button>
          </div>
        </form>
      )}

      <div className="cards">
        {prescriptions.map((p) => (
          <article key={p._id} className="card rx">
            <div className="form-title">
              <div>
                <h2>{fullName(p.patientId)}</h2>
                <small>{p.doctorId?.name ?? 'Médecin supprimé'} · {fmtDate(p.date)}</small>
              </div>
              <button className="icon danger" title="Supprimer" onClick={() => remove(p)}><Trash2 size={16} /></button>
            </div>
            <ul>
              {p.medications.map((m, i) => (
                <li key={i}><strong>{m.name}</strong> {m.dosage && `— ${m.dosage}`} {m.duration && <small>({m.duration})</small>}</li>
              ))}
            </ul>
          </article>
        ))}
        {prescriptions.length === 0 && <p className="muted">Aucune ordonnance.</p>}
      </div>
    </>
  )
}
