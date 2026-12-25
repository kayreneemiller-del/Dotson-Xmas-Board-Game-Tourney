import { useCallback, useEffect, useRef, useState } from 'react'

// Data lives in the shared artifact database when the page runs on claude.ai,
// so every phone with the page open updates live. Anywhere else (Vercel, npm run dev)
// it lives in this browser's localStorage, like for-play.
const COLLECTIONS = ['rounds', 'players', 'gifts', 'settings']
const KEY = 'sibling-showdown'
const EMPTY = { rounds: {}, players: {}, gifts: {}, settings: {} }

function readLocal() {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return EMPTY }
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export function useStore() {
  const [data, setData] = useState(EMPTY)
  const [status, setStatus] = useState('loading') // loading | shared | local
  const [error, setError] = useState(null)
  const db = useRef(null)
  const local = useRef(null)

  useEffect(() => {
    let dead = false
    const unsubs = []
    const goLocal = () => {
      local.current = readLocal()
      setData(local.current)
      setStatus('local')
    }
    if (!window.claude?.use) { goLocal(); return }

    const slow = setTimeout(() => setError('Still connecting to the shared scoreboard…'), 10000)
    const confirmed = new Set()
    window.claude.use('db').then((ns) => {
      if (dead) return
      if (!ns) { clearTimeout(slow); setError(null); goLocal(); return }
      db.current = ns
      for (const c of COLLECTIONS) {
        unsubs.push(ns.collection(c).onSnapshot((snap) => {
          setData((d) => ({ ...d, [c]: Object.fromEntries(snap.docs.map((x) => [x.id, x.data()])) }))
          if (snap.metadata.fromCache) return
          confirmed.add(c)
          if (confirmed.size === COLLECTIONS.length) { clearTimeout(slow); setError(null); setStatus('shared') }
        }, () => { clearTimeout(slow); setError('Lost the shared scoreboard. Reopen the page to reconnect.') }))
      }
    })
    return () => { dead = true; clearTimeout(slow); unsubs.forEach((u) => u()) }
  }, [])

  // Both resolve true on success, false (with a visible message) on failure.
  const write = useCallback(async (collection, id, value) => {
    try {
      if (db.current) {
        const ref = db.current.doc(`${collection}/${id}`)
        await (value ? ref.set(value) : ref.delete())
      } else {
        const next = { ...local.current, [collection]: { ...local.current[collection] } }
        if (value) next[collection][id] = value
        else delete next[collection][id]
        localStorage.setItem(KEY, JSON.stringify(next))
        local.current = next
        setData(next)
      }
      setError(null)
      return true
    } catch (e) {
      setError(e?.code === 'invalid_argument'
        ? 'Not saved: this account can only view. Ask the scorekeeper to log it.'
        : 'Not saved. Check your connection and try again.')
      return false
    }
  }, [])

  const put = useCallback((c, id, value) => write(c, id, value), [write])
  const remove = useCallback((c, id) => write(c, id, null), [write])
  return { data, status, error, put, remove }
}
