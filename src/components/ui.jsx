import { useEffect, useRef, useState } from 'react'
import { Snow } from './festive'

export function Chip({ on, children, className = '', ...rest }) {
  return (
    <button type="button" aria-pressed={!!on} className={`chip ${on ? 'chip-on' : 'chip-off'} ${className}`} {...rest}>
      {children}
    </button>
  )
}

// Two taps to confirm, since browser confirm() is blocked inside artifacts.
export function ConfirmButton({ children, ask, onConfirm, className = '' }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 4000)
    return () => clearTimeout(t)
  }, [armed])
  return (
    <button type="button" className={className} onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}>
      {armed ? ask : children}
    </button>
  )
}

export function Burst({ emoji, title, sub, onDone }) {
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setTimeout(() => done.current(), 2600)
    return () => clearTimeout(t)
  }, [])
  return (
    <button type="button" onClick={onDone} className="fixed inset-0 z-50 w-full flex items-center justify-center bg-pine/90 overflow-hidden px-6">
      <Snow count={24} />
      <span role="status" className="relative block candy rounded-3xl p-3 text-center animate-burst"><span className="block bg-white rounded-2xl px-8 py-9">
        <span className="block text-7xl mb-4">{emoji}</span>
        <span className="block font-display font-bold text-4xl text-berry">{title}</span>
        {sub && <span className="block text-ink mt-2 font-bold">{sub}</span>}
      </span></span>
    </button>
  )
}
