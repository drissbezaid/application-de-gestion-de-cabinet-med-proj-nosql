// Petit client pour l'API Express (proxy Vite sur /api), avec le jeton de connexion
const KEY = 'lesdeuxb_token'

export const token = {
  get: () => localStorage.getItem(KEY),
  set: (t) => localStorage.setItem(KEY, t),
  clear: () => localStorage.removeItem(KEY),
}

// Appelé quand le serveur répond 401 (session expirée)
let onUnauthorized = () => {}
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

async function request(method, url, body) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  const t = token.get()
  if (t) headers.Authorization = `Bearer ${t}`

  const res = await fetch(`/api${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && url !== '/auth/login') onUnauthorized()
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`)
  return data
}

export const api = {
  get: (url) => request('GET', url),
  post: (url, body) => request('POST', url, body),
  put: (url, body) => request('PUT', url, body),
  patch: (url, body) => request('PATCH', url, body),
  del: (url) => request('DELETE', url),
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR') : '—')
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '')
export const fullName = (p) => (p ? `${p.firstName} ${p.lastName}` : 'Patient supprimé')
export const doctorLabel = (d) => (d ? `${d.name}, ${d.specialty}` : 'Médecin supprimé')

// Statuts d'un médecin
export const STATUS = {
  online: 'En ligne',
  pause: 'En pause',
  rdv: 'En rendez-vous',
  offline: 'Hors ligne',
}
