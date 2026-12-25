import { useMemo, useState } from 'react'
import { DEFAULT_PLAYERS } from './constants'
import { newId, useStore } from './lib/store'
import { tournament } from './lib/scoring'
import { Burst } from './components/ui'
import { Drift, Garland, Snow, Stockings } from './components/festive'
import Log from './pages/Log'
import Standings from './pages/Standings'
import Gifts from './pages/Gifts'
import Players from './pages/Players'

const TABS = [
  { id: 'log', label: 'Log game', icon: '🎄' },
  { id: 'standings', label: 'Standings', icon: '⭐' },
  { id: 'gifts', label: 'Gifts', icon: '🎁' },
  { id: 'players', label: 'Players', icon: '⛄' },
]
const DRAFT = 'sibling-showdown-draft'

// A half-entered game survives a reload or the phone dropping the tab.
function loadDraft() {
  try { return JSON.parse(localStorage.getItem(DRAFT)) } catch { return null }
}

export default function App() {
  const { data, status, error, put, remove } = useStore()
  const [tab, setTab] = useState('log')
  const [draft, setDraftState] = useState(loadDraft)
  const [burst, setBurst] = useState(null)

  const setDraft = (d) => {
    setDraftState(d)
    try { d ? localStorage.setItem(DRAFT, JSON.stringify(d)) : localStorage.removeItem(DRAFT) } catch { /* storage blocked */ }
  }
  const go = (id) => { setTab(id); window.scrollTo(0, 0) }

  const players = useMemo(() => DEFAULT_PLAYERS.map((p) => ({ ...p, ...data.players[p.id] })), [data.players])
  const rounds = useMemo(() => Object.entries(data.rounds).map(([id, r]) => ({ ...r, id })), [data.rounds])
  const t = useMemo(() => tournament(rounds, players), [rounds, players])
  const finished = !!data.settings.tournament?.finished
  const names = (ids) => players.filter((p) => ids.includes(p.id)).map((p) => p.name).join(' & ')

  const saveRound = async (d) => {
    const { id = newId(), ...body } = d
    const round = { ...body, at: d.at ?? Date.now() }
    round.scores = Object.fromEntries(Object.entries(round.scores).filter(([p]) => round.players.includes(p)))
    if (!(await put('rounds', id, round))) return
    setDraft(null)
    const { res } = tournament([{ ...round, id }], players).log[0]
    setBurst({
      emoji: { 'coop-loss': '💥', 'coop-win': '🤝', tie: '⚖️', win: '🏆' }[res.kind],
      title: { 'coop-loss': 'Bah, humbug!', 'coop-win': 'You did it together!', tie: `${names(res.winners)} tie!`, win: `${names(res.winners)} ${res.winners.length > 1 ? 'win' : 'wins'}!` }[res.kind],
      sub: round.gift && res.kind !== 'coop-loss' ? 'There’s a gift waiting in the Gifts tab' : round.game,
    })
    go('standings')
  }

  const finish = async (on) => {
    if (!(await put('settings', 'tournament', { finished: on }))) return
    if (on) setBurst(t.tied.champion
      ? { emoji: '⚖️', title: 'Tied for first!', sub: 'Time for a tiebreaker' }
      : { emoji: '👑', title: `${names(t.holders.champion)} wins Christmas!`, sub: 'Go unwrap those gifts' })
  }

  const clearAll = async () => {
    for (const id of Object.keys(data.rounds)) if (!(await remove('rounds', id))) return
    for (const id of Object.keys(data.gifts)) if (!(await remove('gifts', id))) return
    await remove('settings', 'tournament')
  }

  const deleteRound = async (id) => {
    if ((await remove('rounds', id)) && data.gifts[`game-${id}`]) await remove('gifts', `game-${id}`)
  }

  return (
    <div className="pb-nav">
      <header className="relative bg-pine pt-safe overflow-hidden">
        <Snow />
        <div className="max-w-2xl mx-auto relative">
          <Garland />
          <div className="px-4 text-center">
            <h1 className="font-display font-bold text-[44px] leading-none text-white">Sibling Showdown</h1>
            <p className="text-white font-bold mt-1 mb-4">A very Dotson Christmas</p>
            {!(tab === 'log' && draft) && <Stockings stats={players.map((p) => t.ranked.find((s) => s.id === p.id))} started={t.log.length > 0} />}
          </div>
        </div>
        <Drift />
      </header>
      <main className="max-w-2xl mx-auto px-4 pt-5">
      {error && <p role="alert" className="card ring-4 ring-gold mb-5">{error}</p>}

      {status === 'loading' ? <p className="font-bold py-10 text-center">Setting up the board…</p> : <>
        {tab === 'log' && (finished && !draft
          ? <div className="card text-center space-y-3">
              <p>The champion has been crowned. Reopen the tournament from the Gifts tab to log more games.</p>
              <button type="button" className="btn-gold" onClick={() => go('gifts')}>Go to gifts</button>
            </div>
          : <Log key={draft?.id ?? draft?.game ?? 'pick'} players={players} rounds={rounds} draft={draft} setDraft={setDraft} onSave={saveRound} />)}
        {tab === 'standings' && <Standings t={t} players={players} onDelete={deleteRound} onEdit={(r) => { setDraft(r); go('log') }} />}
        {tab === 'gifts' && <Gifts t={t} players={players} gifts={data.gifts} finished={finished} onFinish={finish} put={put} remove={remove} celebrate={setBurst} />}
        {tab === 'players' && <Players players={players} status={status} put={put} onClear={clearAll} hasGames={rounds.length > 0} />}
      </>}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white pb-safe"><div className="candy h-2" aria-hidden="true" /><div className="">
        <div className="flex max-w-2xl mx-auto">
          {TABS.map((x) => (
            <button key={x.id} type="button" aria-current={tab === x.id ? 'page' : undefined} onClick={() => go(x.id)}
              className={`flex-1 py-1.5 m-1 rounded-xl ${tab === x.id ? 'bg-pine text-white' : 'text-ink'}`}>
              <span className="block text-xl">{x.icon}</span><span className="text-[13px] font-bold">{x.label}</span>
            </button>
          ))}
        </div></div>
      </nav>
      {burst && <Burst {...burst} onDone={() => setBurst(null)} />}
    </div>
  )
}
