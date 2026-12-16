import { useState } from 'react'
import { Plus, Trash2, Pencil, X, Stethoscope } from 'lucide-react'
import { api, fmtDate, toInputDate, fullName, doctorLabel } from '../api.js'
import { useList } from '../useList.js'
import { useAuth } from '../auth.js'

const EMPTY = { firstName: '', lastName: '', email: '', birthDate: '', gender: '', phone: '', bloodType: '' }
const EMPTY_HISTORY = { date: '', condition: '', treatment: '', notes: '', doctorId: '' }

const age = (d) => (d ? Math.floor((Date.now() - new Date(d)) / 31557600000) : null)

export default function Patients() {
  const user = useAuth()
  const isDoctor = user.role === 'doctor'
  const { items: patients, error, setError, reload } = useList('/patients')
  const { items: doctors } = useList('/doctors')
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(null) // null = fermé, sinon {..., _id?}
  const [history, setHistory] = useState(EMPTY_HISTORY)
  const [search, setSearch] = useState('')

  const selected = patients.find((p) => p._id === selectedId)
  const filtered = patients.filter((p) => fullName(p).toLowerCase().includes(search.toLowerCase()))

  const run = async (fn) => {
    try { await fn(); setError('') } catch (e) { setError(e.message) }
  }

  const save = (e) => {
    e.preventDefault()
    run(async () => {
      // On n'envoie que les champs du formulaire (pas l'historique ni les dates système)
      const body = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, form[k] || null]))
      body.firstName = form.firstName
      body.lastName = form.lastName
      body.email = form.email
      // Création : on crée aussi le compte du patient avec un mot de passe provisoire
      if (!form._id) body.password = form.password
      const saved = form._id ? await api.put(`/patients/${form._id}`, body) : await api.post('/patients', body)
      setForm(null)
      setSelectedId(saved._id)
      await reload()
    })
  }

  const remove = (p) => {
    if (!confirm(`Supprimer ${fullName(p)} ainsi que ses rendez-vous et ordonnances ?`)) return
    run(async () => {
      await api.del(`/patients/${p._id}`)
      setSelectedId(null)
      await reload()
    })
  }

  const addHistory = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post(`/patients/${selected._id}/history`, history)
      setHistory(EMPTY_HISTORY)
      await reload()
    })
  }

  const removeHistory = (hid) =>
    run(async () => {
      await api.del(`/patients/${selected._id}/history/${hid}`)
      await reload()
    })

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const setH = (k) => (e) => setHistory({ ...history, [k]: e.target.value })

  return (
    <>
      <header className="page-head">
        <h1>Patients</h1>
        <button className="primary" onClick={() => setForm(EMPTY)}><Plus size={16} /> Nouveau patient</button>
      </header>
      {error && <p className="error">{error}</p>}

      {form && (
        <form className="card form" onSubmit={save}>
          <div className="form-title">
            <h2>{form._id ? 'Modifier le patient' : 'Nouveau patient'}</h2>
            <button type="button" className="icon" onClick={() => setForm(null)}><X size={18} /></button>
          </div>
          <div className="grid">
            <label>Prénom *<input required value={form.firstName} onChange={set('firstName')} /></label>
            <label>Nom *<input required value={form.lastName} onChange={set('lastName')} /></label>
            <label>Email (identifiant de connexion) *<input type="email" required value={form.email} onChange={set('email')} /></label>
            {!form._id && (
              <label>Mot de passe provisoire *<input required minLength={6} value={form.password || ''} onChange={set('password')} /></label>
            )}
            <label>Date de naissance<input type="date" value={form.birthDate} onChange={set('birthDate')} /></label>
            <label>Sexe
              <select value={form.gender} onChange={set('gender')}>
                <option value="">—</option><option value="F">F</option><option value="M">M</option>
              </select>
            </label>
            <label>Téléphone<input value={form.phone} onChange={set('phone')} /></label>
            <label>Groupe sanguin
              <select value={form.bloodType} onChange={set('bloodType')}>
                <option value="">—</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
          </div>
          <button className="primary">{form._id ? 'Enregistrer' : 'Créer le dossier et le compte'}</button>
          {!form._id && <small>Communiquez l'email et le mot de passe au patient pour qu'il puisse consulter son dossier.</small>}
        </form>
      )}

      <div className="split">
        <div className="card list">
          <input className="search" placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {filtered.map((p) => (
            <button key={p._id} className={`row ${p._id === selectedId ? 'selected' : ''}`} onClick={() => setSelectedId(p._id)}>
              <strong>{fullName(p)}</strong>
              <small>{age(p.birthDate) !== null ? `${age(p.birthDate)} ans` : ''} {p.bloodType && `· ${p.bloodType}`}</small>
            </button>
          ))}
          {filtered.length === 0 && <p className="muted">Aucun patient.</p>}
        </div>

        <div className="card">
          {!selected ? (
            <p className="muted">Sélectionnez un patient pour voir son dossier.</p>
          ) : (
            <>
              <div className="form-title">
                <h2>{fullName(selected)}</h2>
                <div className="actions">
                  <button className="icon" title="Modifier" onClick={() => setForm({ ...EMPTY, ...selected, birthDate: toInputDate(selected.birthDate) })}><Pencil size={16} /></button>
                  <button className="icon danger" title="Supprimer" onClick={() => remove(selected)}><Trash2 size={16} /></button>
                </div>
              </div>
              <dl className="facts">
                <div><dt>Naissance</dt><dd>{fmtDate(selected.birthDate)}</dd></div>
                <div><dt>Sexe</dt><dd>{selected.gender || '—'}</dd></div>
                <div><dt>Téléphone</dt><dd>{selected.phone || '—'}</dd></div>
                <div><dt>Groupe sanguin</dt><dd>{selected.bloodType || '—'}</dd></div>
                <div><dt>Email</dt><dd className="wrap">{selected.email || '—'}</dd></div>
              </dl>

              <h3>Historique médical <span className="badge">{selected.medicalHistory.length}</span></h3>
              <ul className="timeline">
                {[...selected.medicalHistory]
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((h) => (
                    <li key={h._id}>
                      <div>
                        <small>{fmtDate(h.date)}</small>
                        <strong>{h.condition}</strong>
                        {h.treatment && <span>Traitement : {h.treatment}</span>}
                        {h.notes && <em>{h.notes}</em>}
                        <span className="by"><Stethoscope size={13} /> {doctorLabel(h.doctorId)}</span>
                      </div>
                      <button className="icon danger" title="Retirer" onClick={() => removeHistory(h._id)}><Trash2 size={14} /></button>
                    </li>
                  ))}
                {selected.medicalHistory.length === 0 && <li className="muted">Aucun antécédent.</li>}
              </ul>

              <form className="inline-form" onSubmit={addHistory}>
                <input type="date" required value={history.date} onChange={setH('date')} />
                <input required placeholder="Pathologie *" value={history.condition} onChange={setH('condition')} />
                <input placeholder="Traitement" value={history.treatment} onChange={setH('treatment')} />
                <input placeholder="Notes" value={history.notes} onChange={setH('notes')} />
                {isDoctor ? (
                  <span className="fixed" title="Le traitement est enregistré à votre nom"><Stethoscope size={14} /> Vous</span>
                ) : (
                  <select required value={history.doctorId} onChange={setH('doctorId')} aria-label="Médecin traitant">
                    <option value="">Médecin *</option>
                    {doctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                )}
                <button className="primary"><Plus size={16} /> Ajouter</button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  )
}
