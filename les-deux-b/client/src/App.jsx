import { useEffect, useState } from 'react'
import { Users, Stethoscope, CalendarDays, Pill, LogOut, FileText } from 'lucide-react'
import { api, token, setUnauthorizedHandler, STATUS } from './api.js'
import { AuthContext } from './auth.js'
import Login from './pages/Login.jsx'
import MyRecord from './pages/MyRecord.jsx'
import Patients from './pages/Patients.jsx'
import Doctors from './pages/Doctors.jsx'
import Appointments from './pages/Appointments.jsx'
import Prescriptions from './pages/Prescriptions.jsx'

const ORG_TABS = [
  { id: 'patients', label: 'Patients', icon: Users, Page: Patients },
  { id: 'doctors', label: 'Médecins', icon: Stethoscope, Page: Doctors },
  { id: 'appointments', label: 'Rendez-vous', icon: CalendarDays, Page: Appointments },
  { id: 'prescriptions', label: 'Ordonnances', icon: Pill, Page: Prescriptions },
]
const PATIENT_TABS = [{ id: 'record', label: 'Mon dossier', icon: FileText, Page: MyRecord }]

const ROLE_LABEL = { admin: 'Administration', doctor: 'Médecin', patient: 'Patient' }

export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => !!token.get())

  // Au chargement : si un jeton existe, on récupère la personne connectée
  useEffect(() => {
    setUnauthorizedHandler(() => { token.clear(); setUser(null) })
    if (!token.get()) return
    api.get('/auth/me').then(setUser, () => token.clear()).finally(() => setChecking(false))
  }, [])

  const logout = async () => {
    try { await api.post('/auth/logout') } catch { /* déjà déconnecté */ }
    token.clear()
    setUser(null)
  }

  if (checking) return <p className="muted center">Chargement…</p>
  if (!user) return <Login onLogin={setUser} />

  return (
    <AuthContext.Provider value={user}>
      <Shell key={user.id} user={user} setUser={setUser} logout={logout} />
    </AuthContext.Provider>
  )
}

function Shell({ user, setUser, logout }) {
  const tabs = user.role === 'patient' ? PATIENT_TABS : ORG_TABS
  const [tab, setTab] = useState(tabs[0].id)
  const { Page } = tabs.find((t) => t.id === tab)
  const isDoctor = user.role === 'doctor'

  // Le médecin connecté envoie un signe de vie chaque minute (pour l'icône « connecté »)
  useEffect(() => {
    if (!isDoctor) return
    const beat = () => api.post('/auth/heartbeat').catch(() => {})
    beat()
    const t = setInterval(beat, 60000)
    return () => clearInterval(t)
  }, [isDoctor])

  const changeStatus = async (status) => {
    try {
      await api.patch('/auth/status', { status })
      setUser({ ...user, status })
    } catch (e) {
      alert(e.message)
    }
  }

  const myStatus = !user.status || user.status === 'offline' ? 'online' : user.status

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">BB</span>
          <div>
            <strong>Les Deux B</strong>
            <small>Cabinet médical</small>
          </div>
        </div>
        <nav>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>

        <div className="me">
          <div className="me-name">
            {isDoctor && <span className={`dot ${myStatus}`} />}
            <div>
              <strong>{user.name}</strong>
              <small>{ROLE_LABEL[user.role]}</small>
            </div>
          </div>
          {isDoctor && (
            <label className="me-status">Mon statut
              <select value={myStatus} onChange={(e) => changeStatus(e.target.value)}>
                <option value="online">{STATUS.online}</option>
                <option value="pause">{STATUS.pause}</option>
                <option value="rdv">{STATUS.rdv}</option>
              </select>
            </label>
          )}
          <button className="logout" onClick={logout}><LogOut size={16} /> Se déconnecter</button>
        </div>
      </aside>
      <main className="content">
        <Page />
      </main>
    </div>
  )
}
