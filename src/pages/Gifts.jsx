import { useState } from 'react'
import { AWARDS } from '../constants'
import { newId } from '../lib/store'
import { ConfirmButton } from '../components/ui'

function Gift({ title, hint, winner, note, canOpen, gift, onOpen, onContents, onRemove }) {
  const [text, setText] = useState(gift.contents ?? '')
  const dirty = text.trim() !== (gift.contents ?? '')
  return (
    <li className={`card ${gift.opened ? '!border-gold' : ''}`}>
      <div className="flex gap-3">
        <span className="text-4xl">{gift.opened ? '🎉' : '🎁'}</span>
        <div className="flex-1">
          <h3 className="font-bold text-lg leading-tight">{title}</h3>
          <p className="text-sm text-cream/80">{hint}</p>
          {winner && <p className="font-display text-xl text-gold mt-1">{winner}</p>}
          {note && <p className="text-sm mt-1">{note}</p>}
        </div>
      </div>
      {canOpen && !gift.opened && <button type="button" className="btn-berry w-full mt-3" onClick={onOpen}>Unwrap it</button>}
      {gift.opened && (
        <form className="flex gap-2 mt-3" onSubmit={(e) => { e.preventDefault(); onContents(text.trim()) }}>
          <input aria-label="What was inside?" className="field" placeholder="What was inside?" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn-gold shrink-0 !px-4" disabled={!dirty}>{dirty || !gift.contents ? 'Save' : 'Saved'}</button>
        </form>
      )}
      {onRemove && !gift.opened && (
        <div className="text-right"><ConfirmButton className="px-3 text-sm underline text-cream" ask="Tap again to remove" onConfirm={onRemove}>Remove</ConfirmButton></div>
      )}
    </li>
  )
}

export default function Gifts({ t, players, gifts, finished, onFinish, put, remove, celebrate }) {
  const names = (ids) => players.filter((p) => ids.includes(p.id)).map((p) => p.name).join(' & ')
  const list = Object.entries(gifts).filter(([, g]) => g.award).sort((a, b) => a[1].at - b[1].at)
  const gameGifts = t.log.filter((x) => x.round.gift)

  const open = (id, gift, who) => put('gifts', id, { ...gift, opened: true })
    .then((ok) => ok && celebrate({ emoji: '🎁', title: `${who} unwraps a gift!`, sub: 'Show everyone what it is' }))

  return (
    <div className="space-y-5">
      <section className="card !bg-berry !border-gold/60 text-center">
        <h2 className="font-display text-2xl">{finished ? 'The tournament is over' : 'Surprise gifts, sealed until the end'}</h2>
        <p className="mt-1">
          {finished
            ? t.tied.champion ? `${names(t.holders.champion)} are tied for first. Reopen and play a tiebreaker!` : `${names(t.holders.champion)} is the champion!`
            : 'When the last game is logged, crown the champion to unlock the prizes.'}
        </p>
        {finished
          ? <button type="button" className="btn-ghost mt-4" onClick={() => onFinish(false)}>Reopen the tournament</button>
          : <ConfirmButton className="btn-gold mt-4" ask="Tap again: that's the last game" onConfirm={() => t.log.length && onFinish(true)}>
              {t.log.length ? 'Crown the champion' : 'Log a game first'}
            </ConfirmButton>}
      </section>

      <section>
        <h2 className="h2 mb-3">Tournament prizes</h2>
        <ul className="space-y-3">
          {list.map(([id, g]) => {
            const award = AWARDS.find((x) => x.id === g.award)
            const ids = t.holders[g.award] ?? []
            const tied = t.tied[g.award]
            const who = names(ids)
            return (
              <Gift key={id} gift={g} title={award?.label ?? 'Prize'} hint={award?.hint}
                winner={g.opened ? g.winner : finished && !tied ? who : null}
                note={!g.opened && finished ? (tied ? `Tied: ${who}. Settle it with a tiebreaker.` : !who ? 'Nobody qualifies for this one.' : null) : null}
                canOpen={finished && !tied && !!who}
                onOpen={() => open(id, { ...g, winner: who }, who)}
                onContents={(contents) => put('gifts', id, { ...g, contents })}
                onRemove={() => remove('gifts', id)} />
            )
          })}
        </ul>
        <div className="card mt-3">
          <h3 className="font-bold">Add a gift for…</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {AWARDS.map((x) => (
              <button key={x.id} type="button" className="chip chip-off" onClick={() => put('gifts', newId(), { award: x.id, at: Date.now(), opened: false, contents: '' })}>+ {x.label}</button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="h2 mb-3">Single-game gifts</h2>
        {!gameGifts.length && <p className="text-cream">Turn on “Winner gets a gift” while logging a game and it shows up here right away.</p>}
        <ul className="space-y-3">
          {gameGifts.map(({ round: r, res }) => {
            const id = `game-${r.id}`
            const g = gifts[id] ?? { at: r.at, opened: false, contents: '' }
            const who = names(res.kind === 'coop-win' ? r.players : res.winners)
            return (
              <Gift key={id} gift={g} title={r.game} hint={res.kind === 'tie' ? 'Tied, so share it' : 'Won this game'}
                winner={g.opened ? g.winner : who} note={who ? null : 'Nobody won, so the gift stays wrapped.'} canOpen={!!who}
                onOpen={() => open(id, { ...g, winner: who }, who)}
                onContents={(contents) => put('gifts', id, { ...g, contents })} />
            )
          })}
        </ul>
      </section>
    </div>
  )
}
