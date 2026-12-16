import { useState } from 'react'
import { LogIn, Mail, Lock } from 'lucide-react'
import { api, token } from '../api.js'

// Un seul formulaire : le serveur reconnaît s'il s'agit d'un patient ou de l'organisation
export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await api.post('/auth/login', { email, password })
      token.set(res.token)
      onLogin(res.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <form className="card login-card" onSubmit={submit}>
        <div className="brand dark">
          <span className="logo">BB</span>
          <div>
            <strong>Les Deux B</strong>
            <small>Cabinet médical</small>
          </div>
        </div>
        <p className="muted">Connectez-vous à votre espace patient ou à l'espace de l'organisation.</p>

        <label>Email
          <span className="with-icon">
            <Mail size={16} />
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </span>
        </label>
        <label>Mot de passe
          <span className="with-icon">
            <Lock size={16} />
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </span>
        </label>

        {error && <p className="error">{error}</p>}

        <button className="primary full" disabled={busy}>
          <LogIn size={16} /> {busy ? 'Connexion…' : 'Se connecter'}
        </button>
        <small>Les comptes sont créés par l'organisation. Demandez vos identifiants à l'accueil.</small>
      </form>
    </div>
  )
}
