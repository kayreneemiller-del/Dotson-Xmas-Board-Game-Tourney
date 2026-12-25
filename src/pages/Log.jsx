import { useState } from 'react'
import { GAMES, MODES } from '../constants'
import { problem, points, result } from '../lib/scoring'
import { Chip } from '../components/ui'

export function blankRound(game, players) {
  const ids = players.map((p) => p.id)
  return {
    game: game.name, emoji: game.emoji, mode: game.mode ?? 'score',
    players: game.duel ? [] : ids, scores: {}, low: !!game.low, winners: [],
    sides: Object.fromEntries(players.map((p) => [p.id, p.team])),
    winSide: null, coopWon: null, double: false, gift: false, notes: '',
  }
}

function Score({ player, value, onChange }) {
  const [text, setText] = useState(value ?? '')
  return (
    <label className="flex items-center gap-3">
      <span className="flex-1 font-bold" style={{ color: player.color }}>{player.emoji} {player.name}</span>
      <input
        id={`score-${player.id}`}
        className="field !w-28 text-center !text-2xl font-bold tabular-nums"
        inputMode="numeric" autoComplete="off" value={text}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, '').slice(0, 6)
          setText(raw)
          onChange(raw === '' || raw === '-' ? undefined : Number(raw))
        }}
      />
      <button
        type="button" aria-label={`Make ${player.name}'s score negative`} className="chip chip-off !px-3"
        onClick={() => {
          if (text === '' || text === '-') return
          const n = -Number(text) || 0
          setText(String(n))
          onChange(n)
        }}
      >±</button>
    </label>
  )
}

export default function Log({ players, rounds, draft, setDraft, onSave }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  if (!draft) {
    const count = (g) => rounds.filter((r) => r.game === g).length
    const known = new Set(GAMES.map((g) => g.name))
    // Games typed in earlier come back as one-tap buttons, remembering how they were logged.
    const extras = [...new Map(rounds.filter((r) => !known.has(r.game))
      .map((r) => [r.game, { name: r.game, emoji: r.emoji, mode: r.mode, low: r.low }])).values()]
    const Tile = ({ g }) => (
      <button type="button" className="card !p-3 text-left hover:border-gold active:scale-95 transition" onClick={() => setDraft(blankRound(g, players))}>
        <span className="text-2xl block">{g.emoji}</span>
        <span className="font-bold block mt-1 leading-tight">{g.name}</span>
        {count(g.name) > 0 && <span className="text-sm text-gold">Played {count(g.name)}×</span>}
      </button>
    )
    const start = (e) => {
      e.preventDefault()
      const n = name.trim()
      if (!n) return
      const match = [...GAMES, ...extras].find((g) => g.name.toLowerCase() === n.toLowerCase())
      setDraft(blankRound(match ?? { name: n, emoji: '🎁' }, players))
      setName('')
    }
    return (
      <div className="space-y-6">
        <form onSubmit={start} className="card space-y-2">
          <label htmlFor="new-game" className="h2 block">What are we playing?</label>
          <div className="flex gap-2">
            <input id="new-game" className="field" placeholder="Type any game" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn-gold shrink-0" disabled={!name.trim()}>Start</button>
          </div>
        </form>
        {extras.length > 0 && (
          <section><h2 className="h2 mb-3">Today's games</h2>
            <div className="grid grid-cols-2 gap-3">{extras.map((g) => <Tile key={g.name} g={g} />)}</div>
          </section>
        )}
        <section><h2 className="h2 mb-3">Everyone plays</h2>
          <div className="grid grid-cols-2 gap-3">{GAMES.filter((g) => !g.duel).map((g) => <Tile key={g.name} g={g} />)}</div>
        </section>
        <section><h2 className="h2 mb-3">Two-player duels</h2>
          <div className="grid grid-cols-2 gap-3">{GAMES.filter((g) => g.duel).map((g) => <Tile key={g.name} g={g} />)}</div>
        </section>
      </div>
    )
  }

  const set = (patch) => setDraft({ ...draft, ...patch })
  const inGame = players.filter((p) => draft.players.includes(p.id))
  const label = (ids) => players.filter((p) => ids.includes(p.id)).map((p) => p.name).join(' & ')
  const issue = problem(draft)
  const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  const side = (s) => inGame.filter((p) => draft.sides[p.id] === s)
  const pts = issue ? null : points(draft)
  const res = issue ? null : result(draft)

  const save = async () => {
    setBusy(true)
    await onSave(draft)
    setBusy(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="text-4xl">{draft.emoji}</span>
        <h2 className="font-display text-2xl flex-1 leading-tight">{draft.game}</h2>
        <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => setDraft(null)}>Cancel</button>
      </div>

      <section className="card">
        <h3 className="font-bold mb-2">Who's playing?</h3>
        <div className="grid grid-cols-2 gap-2">
          {players.map((p) => (
            <Chip key={p.id} on={draft.players.includes(p.id)}
              onClick={() => set({ players: toggle(draft.players, p.id), winners: draft.winners.filter((x) => x !== p.id) })}>
              {p.emoji} {p.name}
            </Chip>
          ))}
        </div>
        <h3 className="font-bold mt-4 mb-2">How do we record it?</h3>
        <div className="grid grid-cols-2 gap-2">
          {MODES.map((m) => <Chip key={m.id} on={draft.mode === m.id} onClick={() => set({ mode: m.id })}>{m.label}</Chip>)}
        </div>
      </section>

      {inGame.length >= 2 && (
        <section className="card space-y-3">
          {draft.mode === 'score' && <>
            {inGame.map((p) => (
              <Score key={p.id} player={p} value={draft.scores[p.id]}
                onChange={(v) => {
                  const scores = { ...draft.scores }
                  if (v === undefined) delete scores[p.id]
                  else scores[p.id] = v
                  set({ scores })
                }} />
            ))}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Chip on={!draft.low} onClick={() => set({ low: false })}>Highest wins</Chip>
              <Chip on={draft.low} onClick={() => set({ low: true })}>Lowest wins</Chip>
            </div>
          </>}
          {draft.mode === 'winner' && <>
            <h3 className="font-bold">Who won? <span className="font-normal text-cream/80">Tap more than one for a tie.</span></h3>
            <div className="grid grid-cols-2 gap-2">
              {inGame.map((p) => (
                <Chip key={p.id} on={draft.winners.includes(p.id)} onClick={() => set({ winners: toggle(draft.winners, p.id) })}>{p.emoji} {p.name}</Chip>
              ))}
            </div>
          </>}
          {draft.mode === 'teams' && <>
            <h3 className="font-bold">Sides for this game</h3>
            {inGame.map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <span className="flex-1 font-bold" style={{ color: p.color }}>{p.emoji} {p.name}</span>
                {['a', 'b'].map((s) => (
                  <Chip key={s} on={draft.sides[p.id] === s} onClick={() => set({ sides: { ...draft.sides, [p.id]: s } })}>Side {s.toUpperCase()}</Chip>
                ))}
              </div>
            ))}
            {side('a').length > 0 && side('b').length > 0 && <>
              <h3 className="font-bold pt-2">Which side won?</h3>
              <div className="grid gap-2">
                {['a', 'b'].map((s) => <Chip key={s} on={draft.winSide === s} onClick={() => set({ winSide: s })}>{side(s).map((p) => p.name).join(' & ')}</Chip>)}
                <Chip on={draft.winSide === 'tie'} onClick={() => set({ winSide: 'tie' })}>It's a tie</Chip>
              </div>
            </>}
          </>}
          {draft.mode === 'coop' && (
            <div className="grid grid-cols-2 gap-2">
              <Chip on={draft.coopWon === true} onClick={() => set({ coopWon: true })}>We won</Chip>
              <Chip on={draft.coopWon === false} onClick={() => set({ coopWon: false })}>We lost</Chip>
            </div>
          )}
        </section>
      )}

      <section className="card space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Chip on={draft.double} onClick={() => set({ double: !draft.double })}>✨ Double points</Chip>
          <Chip on={draft.gift} onClick={() => set({ gift: !draft.gift })}>🎁 Winner gets a gift</Chip>
        </div>
        <label className="block">
          <span className="text-sm text-cream/80">Notes (optional)</span>
          <textarea id="notes" className="field mt-1" rows={2} maxLength={300} placeholder="Trash talk goes here" value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
      </section>

      {pts && (
        <p className="text-center" aria-live="polite">
          <span className="block font-display text-2xl text-gold">
            {res.kind === 'coop-win' ? 'Team effort!' : res.kind === 'coop-loss' ? 'The game won this one' : res.kind === 'tie' ? `${label(res.winners)} tie` : `${label(res.winners)} ${res.winners.length > 1 ? 'win' : 'wins'}!`}
          </span>
          <span className="text-cream">{inGame.map((p) => `${p.name} +${pts[p.id]}`).join('  ·  ')}</span>
        </p>
      )}
      <button type="button" className="btn-gold w-full" disabled={!!issue || busy} onClick={save}>
        {busy ? 'Saving…' : issue ?? (draft.id ? 'Save changes' : 'Save game')}
      </button>
    </div>
  )
}
