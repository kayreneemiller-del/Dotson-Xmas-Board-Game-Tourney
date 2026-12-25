// Christmas scenery, all drawn inline so nothing extra has to load.
const BULBS = ['#E5304B', '#F6C445', '#4FB477', '#5AA9E6']

export function Garland() {
  return (
    <svg viewBox="0 0 400 46" className="block w-full" aria-hidden="true">
      <path d="M-5 4Q50 44 100 8T200 8T300 8T405 4" fill="none" stroke="#2E8B57" strokeWidth="11" strokeDasharray="3 2.5" />
      <path d="M-5 4Q50 44 100 8T200 8T300 8T405 4" fill="none" stroke="#1D6B41" strokeWidth="4" />
      {[[14, 19], [40, 26], [66, 25], [90, 15], [116, -1], [142, -8], [170, -5], [214, 17], [240, 26], [268, 23], [292, 13], [318, 0], [346, -6], [374, -3]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${Math.max(y, 6) + 6})`}>
          <rect x="-2.5" y="-3" width="5" height="4" fill="#C9972B" />
          <ellipse cy="6" rx="4.5" ry="6.5" fill={BULBS[i % 4]} className="animate-twinkle" style={{ animationDelay: `${(i % 5) * -0.45}s` }} />
        </g>
      ))}
    </svg>
  )
}

export function Snow({ count = 12, fixed }) {
  return (
    <div className={`snow ${fixed ? 'fixed' : 'absolute'} inset-0 overflow-hidden pointer-events-none`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="absolute top-0 text-white animate-fall" style={{ left: `${(i * 37) % 100}%`, fontSize: 10 + ((i * 7) % 14), opacity: 0.75, animationDelay: `${-i * 1.3}s`, animationDuration: `${8 + (i % 5) * 1.5}s` }}>❄</span>
      ))}
    </div>
  )
}

export function Drift() {
  return (
    <svg viewBox="0 0 400 34" preserveAspectRatio="none" className="block w-full h-7" aria-hidden="true">
      <path d="M0 34V18Q45 0 95 14T190 12T290 16T400 10V34Z" fill="#fff" />
    </svg>
  )
}

export function Stockings({ stats, started }) {
  return (
    <ul className="grid grid-cols-4 gap-1" aria-label="Scores so far">
      {stats.map((s, i) => (
        <li key={s.id} className="text-center">
          <div className="relative animate-sway origin-top" style={{ animationDelay: `${-i}s` }}>
            <svg viewBox="0 0 80 100" className="block mx-auto w-full max-w-[96px]" aria-hidden="true">
              <path d="M40 0v10" stroke="#F6C445" strokeWidth="4" />
              <path d="M19 22H61V60Q61 68 53 74L36 90Q22 100 11 90Q2 80 11 71L19 62Z" fill={s.color} stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
              <path d="M61 56V60Q61 68 53 74L46 80Q44 62 61 56Z" fill="#fff" fillOpacity=".85" />
              <path d="M11 71Q2 80 11 90Q18 96 25 95Q26 78 11 71Z" fill="#fff" fillOpacity=".85" />
              <rect x="13" y="8" width="54" height="19" rx="9" fill="#fff" />
            </svg>
            <span className="absolute inset-x-0 top-[28%] text-white text-[26px] font-extrabold tabular-nums leading-none">{s.points}</span>
            {started && s.rank === 1 && <span className="absolute -top-2 right-0 text-2xl rotate-12" title="In the lead">👑</span>}
          </div>
          <div className="text-white font-extrabold text-[15px] truncate">{s.name}</div>
        </li>
      ))}
    </ul>
  )
}

export function Bow({ color }) {
  return (
    <svg width="64" height="36" viewBox="0 0 64 36" aria-hidden="true">
      <path d="M32 22Q8 -6 5 12Q4 30 32 24Q60 30 59 12Q56 -6 32 22Z" fill={color} stroke="rgba(0,0,0,.25)" strokeWidth="1.5" />
      <circle cx="32" cy="22" r="7" fill={color} stroke="rgba(0,0,0,.3)" strokeWidth="1.5" />
    </svg>
  )
}

const dots = 'radial-gradient(circle, rgba(255,255,255,.75) 3px, transparent 3.5px) 0 0 / 22px 22px'
const PAPERS = [
  { background: `${dots}, #17633F`, '--r': '#E5304B' },
  { background: 'repeating-linear-gradient(45deg,#fff 0 9px,#D9405A 9px 18px)', '--r': '#17633F' },
  { background: `${dots}, #1F5FA8`, '--r': '#F6C445' },
  { background: 'repeating-linear-gradient(90deg,#F6C445 0 12px,#FBE3A0 12px 24px)', '--r': '#B5122B' },
  { background: 'repeating-linear-gradient(-45deg,#fff 0 9px,#3C9A68 9px 18px)', '--r': '#B5122B' },
]

export function Present({ index, emoji, title, note, onClick }) {
  const paper = PAPERS[index % PAPERS.length]
  return (
    <button type="button" className="present" onClick={onClick}>
      <Bow color={paper['--r']} />
      <span className="box" style={paper}>
        <span className="tag">
          <span className="block text-2xl leading-none">{emoji}</span>
          <span className="block font-extrabold leading-tight mt-1">{title}</span>
          {note && <span className="block text-sm font-bold text-berry">{note}</span>}
        </span>
      </span>
    </button>
  )
}

// share is 0 to 1; the leading team's tree grows taller.
export function Tree({ share, lead }) {
  return (
    <div className="h-32 flex items-end justify-center" aria-hidden="true">
      <svg viewBox="0 0 100 122" className="transition-all duration-700" style={{ height: `${50 + share * 50}%` }}>
        <rect x="43" y="100" width="14" height="20" fill="#8A5A32" />
        <path d="M50 14L76 48H64L86 76H72L96 104H4L28 76H14L36 48H24Z" fill="#3FA36B" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinejoin="round" />
        {[[46, 40], [58, 58], [36, 66], [66, 84], [48, 82], [26, 94], [78, 97], [50, 98]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={BULBS[[0, 1, 3, 0, 1, 3, 1, 0][i]]} />)}
        <path d="M50 0l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1Z" fill={lead ? '#F6C445' : '#CFE3D8'} />
      </svg>
    </div>
  )
}
