import { RULES } from '../constants'
import { ConfirmButton } from '../components/ui'

const MEDAL = { 1: '👑', 2: '🥈', 3: '🥉', 4: '4th' }

export default function Standings({ t, players, onEdit, onDelete }) {
  const name = (id) => players.find((p) => p.id === id)?.name ?? id
  const names = (ids) => ids.map(name).join(' & ')
  const top = Math.max(1, ...t.stats.map((s) => s.points))
  const [a, b] = t.teams
  const total = a.points + b.points
  const gap = Math.abs(a.points - b.points)

  return (
    <div className="space-y-5">
      <section className="card !bg-berry !border-gold/60">
        <h2 className="font-display text-xl text-center">Team vs team</h2>
        <div className="grid grid-cols-2 gap-3 text-center mt-3">
          {[a, b].map((x) => (
            <div key={x.id}>
              <div className="font-bold leading-tight">{x.name}</div>
              <div className="text-5xl font-bold tabular-nums mt-1">{x.points}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 h-3 rounded-full overflow-hidden bg-surface flex" aria-hidden="true">
          <div className="bg-gold transition-all duration-700" style={{ width: `${total ? (a.points / total) * 100 : 50}%` }} />
        </div>
        <p className="text-center text-sm mt-2">
          {!t.log.length ? 'Log a game to get started.' : gap ? `${a.points > b.points ? a.name : b.name} lead by ${gap}` : 'All tied up'}
        </p>
      </section>

      <section className="card">
        <h2 className="h2 mb-3">Standings</h2>
        <ol className="space-y-4">
          {t.ranked.map((s) => (
            <li key={s.id}>
              <div className="flex items-baseline gap-2">
                <span className="w-9">{t.log.length ? MEDAL[s.rank] : '–'}</span>
                <span className="font-bold text-lg flex-1" style={{ color: s.color }}>{s.emoji} {s.name}</span>
                <span className="text-2xl font-bold tabular-nums">{s.points}</span><span className="text-sm text-cream/80">pts</span>
              </div>
              <div className="ml-11 mt-1 h-2 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(s.points / top) * 100}%`, background: s.color }} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="h2">Player stats</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {t.stats.map((s) => (
            <div key={s.id} className="card">
              <h3 className="font-bold text-lg" style={{ color: s.color }}>{s.emoji} {s.name}</h3>
              <dl className="grid grid-cols-4 text-center mt-2">
                {[['Wins', s.wins], ['Games', s.games], ['Win rate', s.winPct == null ? '–' : `${s.winPct}%`], ['Best run', s.bestStreak]].map(([k, v]) => (
                  <div key={k} className="flex flex-col-reverse"><dt className="text-[13px] text-cream/80">{k}</dt><dd className="text-xl font-bold tabular-nums">{v}</dd></div>
                ))}
              </dl>
              <p className="text-sm text-cream/90 mt-3">
                {s.bestGame ? `Best game: ${s.bestGame}` : 'No wins yet'}
                {s.ties > 0 && ` · ${s.ties} tied`}
                {s.streak >= 2 && ` · 🔥 ${s.streak} in a row`}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Head to head</h2>
        <p className="text-sm text-cream/80 mb-3">Times the player on the left finished ahead of the player on top.</p>
        <table className="w-full text-center text-sm table-fixed">
          <thead><tr><td />{players.map((p) => <th key={p.id} scope="col" className="py-2 truncate" style={{ color: p.color }}>{p.name}</th>)}</tr></thead>
          <tbody>
            {players.map((r) => (
              <tr key={r.id} className="border-t border-white/10">
                <th scope="row" className="text-left py-2 truncate" style={{ color: r.color }}>{r.name}</th>
                {players.map((c) => <td key={c.id} className="text-lg font-bold tabular-nums">{r.id === c.id ? <span className="text-white/30">·</span> : t.h2h(r.id, c.id)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2 className="h2 mb-2">Badges</h2>
        <ul className="divide-y divide-white/10">
          {t.badges.map((x) => (
            <li key={x.name} className="flex items-center gap-3 py-2">
              <span className={`text-2xl ${x.by.length ? '' : 'grayscale opacity-50'}`}>{x.emoji}</span>
              <span className="flex-1"><span className="font-bold block">{x.name}</span><span className="text-sm text-cream/80">{x.hint}</span></span>
              <span className="text-sm text-gold font-bold text-right">{names(x.by)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="h2 mb-2">Game log</h2>
        {!t.log.length && <p className="text-cream/80">Nothing logged yet.</p>}
        <ul className="divide-y divide-white/10">
          {[...t.log].reverse().map(({ round: r, res, pts }) => (
            <li key={r.id} className="py-3">
              <div className="flex gap-2">
                <span className="text-xl">{r.emoji}</span>
                <div className="flex-1">
                  <div className="font-bold">{r.game}{r.double && ' ✨×2'}{r.gift && ' 🎁'}</div>
                  <div className="text-sm text-gold">
                    {{ 'coop-win': 'Won together', 'coop-loss': 'Lost together', tie: `${names(res.winners)} tied`, win: `${names(res.winners)} won` }[res.kind]}
                    <span className="text-cream/80"> · {new Date(r.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-sm text-cream/90">
                    {r.players.map((p) => `${name(p)} ${r.mode === 'score' ? `${r.scores[p]} ` : ''}(+${pts[p]})`).join(', ')}
                  </div>
                  {r.notes && <div className="text-sm italic mt-1 break-words">“{r.notes}”</div>}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="px-3 text-sm underline" onClick={() => onEdit(r)}>Edit</button>
                <ConfirmButton className="px-3 text-sm underline text-cream" ask="Tap again to delete" onConfirm={() => onDelete(r.id)}>Delete</ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="h2 mb-2">How points work</h2>
        <dl className="divide-y divide-white/10">
          {RULES.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt>{k}</dt><dd className="font-bold text-gold whitespace-nowrap">{v}</dd></div>)}
        </dl>
        <p className="text-sm text-cream/80 mt-2">If points are level, the player with more wins ranks higher.</p>
      </section>
    </div>
  )
}
