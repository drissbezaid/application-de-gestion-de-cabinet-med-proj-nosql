import { useEffect, useState } from 'react'
import { Plus, Trash2, Pencil, X, Wifi } from 'lucide-react'
import { api, STATUS } from '../api.js'
import { useList } from '../useList.js'
import { useAuth } from '../auth.js'

const EMPTY = { name: '', specialty: '', email: '', phone: '' }

export default function Doctors() {
  const user = useAuth()
  const isAdmin = user.role === 'admin'
  const { items: doctors, error, setError, reload, refresh } = useList('/doctors')
  const { items: specialties } = useList('/doctors/specialties')
  const [form, setForm] = useState(null)

  // Présence à jour automatiquement : toutes les 3 secondes, au retour sur l'onglet,
  // et immédiatement quand le médecin connecté change son statut
  useEffect(() => {
    const update = () => { if (!document.hidden) refresh() }
    const t = setInterval(update, 3000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', update)
    }
  }, [refresh])

  useEffect(() => { refresh() }, [user.status, refresh])

  const run = async (fn) => {
    try { await fn(); setError('') } catch (e) { setError(e.message) }
  }

  // Ajouter un médecin crée aussi son compte organisation (email + mot de passe provisoire)
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const body = { name: form.name, specialty: form.specialty, email: form.email, phone: form.phone }
      if (form._id) await api.put(`/doctors/${form._id}`, body)
      else await api.post('/doctors', { ...body, password: form.password })
      setForm(null)
      await reload()
    })
  }

  const remove = (d) => {
    if (!confirm(`Supprimer ${d.name} et son compte ?`)) return
    run(async () => { await api.del(`/doctors/${d._id}`); await reload() })
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const connected = doctors.filter((d) => d.connected).length

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Médecins</h1>
          <small>{connected} connecté{connected > 1 ? 's' : ''} sur {doctors.length}</small>
        </div>
        {isAdmin && <button className="primary" onClick={() => setForm(EMPTY)}><Plus size={16} /> Nouveau médecin</button>}
      </header>
      {error && <p className="error">{error}</p>}

      {form && isAdmin && (
        <form className="card form" onSubmit={save}>
          <div className="form-title">
            <h2>{form._id ? 'Modifier le médecin' : 'Nouveau médecin'}</h2>
            <button type="button" className="icon" onClick={() => setForm(null)}><X size={18} /></button>
          </div>
          <div className="grid">
            <label>Nom *<input required value={form.name} onChange={set('name')} placeholder="Dr …" /></label>
            <label>Spécialité *
              <select required value={form.specialty} onChange={set('specialty')}>
                <option value="">Choisir…</option>
                {specialties.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Téléphone<input value={form.phone} onChange={set('phone')} /></label>
            <label>Email (identifiant de connexion) *<input type="email" required value={form.email} onChange={set('email')} /></label>
            {!form._id && (
              <label>Mot de passe provisoire *<input required minLength={6} value={form.password || ''} onChange={set('password')} /></label>
            )}
          </div>
          <button className="primary">{form._id ? 'Enregistrer' : 'Créer le médecin et son compte'}</button>
          {!form._id && <small>Le médecin se connectera avec cet email et ce mot de passe.</small>}
        </form>
      )}

      <div className="card">
        <table>
          <thead><tr><th>Nom</th><th>Spécialité</th><th>Email</th><th>Téléphone</th><th>Statut</th>{isAdmin && <th />}</tr></thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d._id} className={d._id === user.doctorId ? 'me-row' : ''}>
                <td><strong>{d.name}</strong>{d._id === user.doctorId && <small> (vous)</small>}</td>
                <td>{d.specialty || '—'}</td>
                <td className="wrap">{d.email || '—'}</td>
                <td>{d.phone || '—'}</td>
                <td>
                  <span className={`presence ${d.status}`}>
                    <span className={`dot ${d.status}`} />
                    {d.connected && <Wifi size={14} aria-label="Connecté" />}
                    {d.connected ? `Connecté, ${STATUS[d.status].toLowerCase()}` : STATUS.offline}
                  </span>
                </td>
                {isAdmin && (
                  <td className="actions">
                    <button className="icon" title="Modifier" onClick={() => setForm({ ...EMPTY, ...d })}><Pencil size={16} /></button>
                    <button className="icon danger" title="Supprimer" onClick={() => remove(d)}><Trash2 size={16} /></button>
                  </td>
                )}
              </tr>
            ))}
            {doctors.length === 0 && <tr><td colSpan={isAdmin ? 6 : 5} className="muted">Aucun médecin.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}