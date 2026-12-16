import { useEffect, useState } from 'react'
import { Stethoscope } from 'lucide-react'
import { api, fmtDate, fullName, doctorLabel } from '../api.js'

// Espace patient : uniquement son dossier, en lecture seule (aucun bouton de modification)
export default function MyRecord() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/me/record').then(setData, (e) => setError(e.message))
  }, [])

  if (error) return <p className="error">{error}</p>
  if (!data) return <p className="muted">Chargement de votre dossier…</p>

  const { patient: p, appointments, prescriptions } = data

  return (
    <>
      <header className="page-head">
        <h1>Mon dossier</h1>
      </header>

      <div className="card">
        <h2>{fullName(p)}</h2>
        <dl className="facts">
          <div><dt>Naissance</dt><dd>{fmtDate(p.birthDate)}</dd></div>
          <div><dt>Sexe</dt><dd>{p.gender || '—'}</dd></div>
          <div><dt>Téléphone</dt><dd>{p.phone || '—'}</dd></div>
          <div><dt>Groupe sanguin</dt><dd>{p.bloodType || '—'}</dd></div>
          <div><dt>Email</dt><dd className="wrap">{p.email}</dd></div>
        </dl>

        <h3>Historique médical <span className="badge">{p.medicalHistory.length}</span></h3>
        <ul className="timeline">
          {[...p.medicalHistory]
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
              </li>
            ))}
          {p.medicalHistory.length === 0 && <li className="muted">Aucun antécédent.</li>}
        </ul>
      </div>

      <h3>Mes rendez-vous</h3>
      <div className="card">
        <table>
          <thead><tr><th>Date</th><th>Médecin</th><th>Motif</th><th>Statut</th></tr></thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a._id}>
                <td><strong>{fmtDate(a.date)}</strong> <small>{a.time}</small></td>
                <td>{a.doctorId?.name ?? 'Médecin supprimé'}</td>
                <td>{a.reason || '—'}</td>
                <td><span className={`status s-${a.status}`}>{a.status}</span></td>
              </tr>
            ))}
            {appointments.length === 0 && <tr><td colSpan={4} className="muted">Aucun rendez-vous.</td></tr>}
          </tbody>
        </table>
      </div>

      <h3>Mes ordonnances</h3>
      <div className="cards">
        {prescriptions.map((r) => (
          <article key={r._id} className="card rx">
            <small>{r.doctorId?.name ?? 'Médecin supprimé'}, le {fmtDate(r.date)}</small>
            <ul>
              {r.medications.map((m, i) => (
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
