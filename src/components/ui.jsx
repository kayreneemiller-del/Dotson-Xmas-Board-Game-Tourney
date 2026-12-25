import { useEffect, useRef, useState } from 'react'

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
    <button type="button" onClick={onDone} className="fixed inset-0 z-50 w-full flex items-center justify-center bg-black/75 overflow-hidden px-6">
      {[8, 22, 37, 55, 70, 88].map((x, i) => (
        <span key={x} aria-hidden="true" className="absolute top-0 text-3xl animate-fall" style={{ left: `${x}%`, animationDelay: `${-i * 0.7}s` }}>
          {i % 2 ? '🎄' : '❄️'}
        </span>
      ))}
      <span role="status" className="relative block bg-berry border-2 border-gold rounded-3xl px-8 py-10 text-center animate-burst">
        <span className="block text-7xl mb-4">{emoji}</span>
        <span className="block font-display text-3xl text-white">{title}</span>
        {sub && <span className="block text-cream mt-2">{sub}</span>}
      </span>
    </button>
  )
}
