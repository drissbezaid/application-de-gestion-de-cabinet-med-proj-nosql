import { useState } from 'react'
import { Users, Stethoscope, CalendarDays, Pill } from 'lucide-react'
import Patients from './pages/Patients.jsx'
import Doctors from './pages/Doctors.jsx'
import Appointments from './pages/Appointments.jsx'
import Prescriptions from './pages/Prescriptions.jsx'

const TABS = [
  { id: 'patients', label: 'Patients', icon: Users, Page: Patients },
  { id: 'doctors', label: 'Médecins', icon: Stethoscope, Page: Doctors },
  { id: 'appointments', label: 'Rendez-vous', icon: CalendarDays, Page: Appointments },
  { id: 'prescriptions', label: 'Ordonnances', icon: Pill, Page: Prescriptions },
]

export default function App() {
  const [tab, setTab] = useState('patients')
  const { Page } = TABS.find((t) => t.id === tab)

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
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="content">
        <Page />
      </main>
    </div>
  )
}
