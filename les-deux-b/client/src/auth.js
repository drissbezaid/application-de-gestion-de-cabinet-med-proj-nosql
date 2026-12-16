import { createContext, useContext } from 'react'

// Personne connectée : { role: 'admin' | 'doctor' | 'patient', name, doctorId?, patientId?, status? }
export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)
