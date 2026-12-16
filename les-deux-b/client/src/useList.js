import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'

// Charge une liste depuis l'API et expose reload / erreur
export function useList(url) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  const reload = useCallback(
    () => api.get(url).then((data) => { setItems(data); setError('') }, (e) => setError(e.message)),
    [url],
  )

  // Rafraîchissement en arrière-plan : n'efface pas un message d'erreur affiché
  const refresh = useCallback(() => api.get(url).then(setItems, () => {}), [url])

  useEffect(() => {
    let active = true
    api.get(url).then(
      (data) => active && setItems(data),
      (e) => active && setError(e.message),
    )
    return () => { active = false }
  }, [url])

  return { items, error, setError, reload, refresh }
}