import { useState } from 'react'
import { Chip, ConfirmButton } from '../components/ui'

const EMOJI = ['🦋', '🎯', '🎲', '🌟', '👑', '🦌', '⛄', '🎅', '🐧', '🔥']

function PlayerCard({ player, onSave }) {
  const [p, setP] = useState(player)
  const dirty = p.name.trim() && (p.name.trim() !== player.name || p.emoji !== player.emoji || p.team !== player.team)
  return (
    <form className="card space-y-3" onSubmit={(e) => { e.preventDefault(); onSave({ ...p, name: p.name.trim() }) }}>
      <label className="block">
        <span className="text-sm text-cream/80">Name</span>
        <input id={`name-${p.id}`} className="field font-bold" style={{ color: p.color }} maxLength={14} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
      </label>
      <div className="grid grid-cols-5 gap-2">
        {EMOJI.map((x) => <Chip key={x} on={p.emoji === x} className="!px-0 text-xl" aria-label={`Use ${x}`} onClick={() => setP({ ...p, emoji: x })}>{x}</Chip>)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {['a', 'b'].map((x) => <Chip key={x} on={p.team === x} onClick={() => setP({ ...p, team: x })}>Team {x.toUpperCase()}</Chip>)}
      </div>
      <button className="btn-gold w-full" disabled={!dirty}>{dirty ? 'Save' : 'Saved'}</button>
    </form>
  )
}

export default function Players({ players, status, put, onClear, hasGames }) {
  return (
    <div className="space-y-4">
      <p className="text-cream">Change names, emoji or who's on which team. Standings update for the whole day.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {players.map((p) => (
          <PlayerCard key={`${p.id}${p.name}${p.emoji}${p.team}`} player={p}
            onSave={({ id, name, emoji, team }) => put('players', id, { name, emoji, team })} />
        ))}
      </div>
      <section className="card">
        <h2 className="h2">Your data</h2>
        <p className="mt-1 text-cream">{status === 'shared' ? 'Scores are saved online and update live on every phone that has this page open.' : 'Scores are saved in this browser only, so use one phone as the scorekeeper.'}</p>
        {hasGames && <ConfirmButton className="btn-ghost w-full mt-3" ask="Tap again: this deletes every game and gift" onConfirm={onClear}>Clear all games and gifts</ConfirmButton>}
      </section>
    </div>
  )
}
