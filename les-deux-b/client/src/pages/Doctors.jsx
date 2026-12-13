import { useState } from 'react'
import { Plus, Trash2, Pencil, X } from 'lucide-react'
import { api } from '../api.js'
import { useList } from '../useList.js'

const EMPTY = { name: '', specialty: '', phone: '' }

export default function Doctors() {
  const { items: doctors, error, setError, reload } = useList('/doctors')
  const [form, setForm] = useState(null)

  const run = async (fn) => {
    try { await fn(); setError('') } catch (e) { setError(e.message) }
  }

  const save = (e) => {
    e.preventDefault()
    run(async () => {
      form._id ? await api.put(`/doctors/${form._id}`, form) : await api.post('/doctors', form)
      setForm(null)
      await reload()
    })
  }

  const remove = (d) => {
    if (!confirm(`Supprimer ${d.name} ?`)) return
    run(async () => { await api.del(`/doctors/${d._id}`); await reload() })
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <>
      <header className="page-head">
        <h1>Médecins</h1>
        <button className="primary" onClick={() => setForm(EMPTY)}><Plus size={16} /> Nouveau médecin</button>
      </header>
      {error && <p className="error">{error}</p>}

      {form && (
        <form className="card form" onSubmit={save}>
          <div className="form-title">
            <h2>{form._id ? 'Modifier le médecin' : 'Nouveau médecin'}</h2>
            <button type="button" className="icon" onClick={() => setForm(null)}><X size={18} /></button>
          </div>
          <div className="grid">
            <label>Nom *<input required value={form.name} onChange={set('name')} placeholder="Dr …" /></label>
            <label>Spécialité<input value={form.specialty} onChange={set('specialty')} /></label>
            <label>Téléphone<input value={form.phone} onChange={set('phone')} /></label>
          </div>
          <button className="primary">Enregistrer</button>
        </form>
      )}

      <div className="card">
        <table>
          <thead><tr><th>Nom</th><th>Spécialité</th><th>Téléphone</th><th /></tr></thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d._id}>
                <td><strong>{d.name}</strong></td>
                <td>{d.specialty || '—'}</td>
                <td>{d.phone || '—'}</td>
                <td className="actions">
                  <button className="icon" title="Modifier" onClick={() => setForm({ ...EMPTY, ...d })}><Pencil size={16} /></button>
                  <button className="icon danger" title="Supprimer" onClick={() => remove(d)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {doctors.length === 0 && <tr><td colSpan={4} className="muted">Aucun médecin.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
