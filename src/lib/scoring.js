// Pure tournament maths. A round looks like:
// { id, at, game, emoji, mode: 'score'|'winner'|'teams'|'coop', players: [id],
//   scores: {id: n}, low, winners: [id], sides: {id: 'a'|'b'}, winSide: 'a'|'b'|'tie',
//   coopWon, double, gift, notes }

export function result(r) {
  if (r.mode === 'coop') return { kind: r.coopWon ? 'coop-win' : 'coop-loss', winners: [], second: [] }
  if (r.mode === 'teams') {
    if (r.winSide === 'tie') return { kind: 'tie', winners: [...r.players], second: [] }
    return { kind: 'win', winners: r.players.filter((p) => r.sides[p] === r.winSide), second: [] }
  }
  if (r.mode === 'winner') return { kind: r.winners.length > 1 ? 'tie' : 'win', winners: r.winners, second: [] }
  const order = [...new Set(r.players.map((p) => r.scores[p]))].sort((a, b) => (r.low ? a - b : b - a))
  const at = (s) => r.players.filter((p) => r.scores[p] === s)
  const winners = at(order[0])
  const second = winners.length === 1 && r.players.length >= 3 ? at(order[1]) : []
  return { kind: winners.length > 1 ? 'tie' : 'win', winners, second }
}

export function points(r) {
  const { kind, winners, second } = result(r)
  const out = {}
  for (const p of r.players) {
    let n = 1
    if (kind === 'coop-win') n += 2
    else if (winners.includes(p)) n += kind === 'tie' ? 2 : 3
    else if (second.includes(p)) n += 1
    out[p] = n * (r.double ? 2 : 1)
  }
  return out
}

// Is the form complete enough to save? Returns a message, or null when it is.
export function problem(r) {
  if (!r.game?.trim()) return 'Name the game'
  if (r.players.length < 2) return 'Pick at least two players'
  if (r.mode === 'score' && r.players.some((p) => !Number.isFinite(r.scores[p]))) return 'Enter a score for everyone'
  if (r.mode === 'winner' && !r.winners.length) return 'Tap who won'
  if (r.mode === 'teams') {
    if (new Set(r.players.map((p) => r.sides[p])).size < 2) return 'Put at least one player on each side'
    if (!r.winSide) return 'Tap which side won'
  }
  if (r.mode === 'coop' && r.coopWon == null) return 'Did you win or lose?'
  return null
}

// true when a finished ahead of b in round r
function beat(r, res, a, b) {
  if (r.mode === 'coop' || !r.players.includes(a) || !r.players.includes(b)) return false
  if (r.mode === 'score') return r.low ? r.scores[a] < r.scores[b] : r.scores[a] > r.scores[b]
  return res.winners.includes(a) && !res.winners.includes(b)
}

export function tournament(rounds, players) {
  const log = [...rounds]
    .sort((a, b) => a.at - b.at)
    .map((r) => ({ round: r, res: result(r), pts: points(r) }))

  const stats = players.map((p) => {
    const mine = log.filter((x) => x.round.players.includes(p.id))
    const versus = mine.filter((x) => x.round.mode !== 'coop')
    const won = (x) => x.res.kind === 'win' && x.res.winners.includes(p.id)
    let run = 0, best = 0
    for (const x of versus) { run = won(x) ? run + 1 : 0; best = Math.max(best, run) }
    const byGame = {}
    for (const x of versus) if (won(x)) byGame[x.round.game] = (byGame[x.round.game] ?? 0) + 1
    const top = Object.entries(byGame).sort((a, b) => b[1] - a[1])[0]
    const wins = versus.filter(won).length
    return {
      ...p,
      points: mine.reduce((n, x) => n + x.pts[p.id], 0),
      games: mine.length,
      wins,
      ties: versus.filter((x) => x.res.kind === 'tie' && x.res.winners.includes(p.id)).length,
      winPct: versus.length ? Math.round((wins / versus.length) * 100) : null,
      streak: run,
      bestStreak: best,
      bestGame: top?.[0] ?? null,
      gamesWon: Object.keys(byGame).length,
    }
  })

  const ranked = [...stats].sort((a, b) => b.points - a.points || b.wins - a.wins)
  ranked.forEach((s, i) => {
    const prev = ranked[i - 1]
    s.rank = prev && prev.points === s.points && prev.wins === s.wins ? prev.rank : i + 1
  })

  const teams = ['a', 'b'].map((id) => {
    const members = stats.filter((s) => s.team === id)
    return { id, members, name: members.map((m) => m.name).join(' & ') || 'Nobody yet', points: members.reduce((n, m) => n + m.points, 0) }
  })

  const h2h = (a, b) => log.filter((x) => beat(x.round, x.res, a, b)).length

  // Who holds each award right now. More than one id means a tie to break.
  const played = log.length > 0
  const ids = (list) => (played ? list.map((s) => s.id) : [])
  const lastRank = Math.max(...ranked.map((s) => s.rank))
  const maxWins = Math.max(...stats.map((s) => s.wins))
  const leadTeams = teams.filter((t) => t.members.length && t.points === Math.max(...teams.map((x) => x.points)))
  const champs = ranked.filter((s) => s.rank === 1)
  const holders = {
    champion: ids(champs),
    runnerup: ids(ranked.filter((s) => s.rank === 2)),
    last: ids(lastRank > 1 ? ranked.filter((s) => s.rank === lastRank) : []),
    mostwins: ids(maxWins ? stats.filter((s) => s.wins === maxWins) : []),
    team: ids(leadTeams.flatMap((t) => t.members)),
  }
  const tied = {
    champion: holders.champion.length > 1,
    runnerup: holders.runnerup.length > 1,
    last: holders.last.length > 1,
    mostwins: holders.mostwins.length > 1,
    team: played && leadTeams.length > 1,
  }

  const firstWin = log.find((x) => x.res.kind === 'win')
  const nail = (id) => log.some(({ round: r, res }) => {
    if (r.mode !== 'score' || res.kind !== 'win' || res.winners[0] !== id) return false
    const s = r.players.map((p) => r.scores[p]).sort((a, b) => (r.low ? a - b : b - a))
    return Math.abs(s[0] - s[1]) <= 2
  })
  const drought = (id) => {
    let n = 0
    return log.some((x) => {
      if (x.round.mode === 'coop' || !x.round.players.includes(id)) return false
      n = x.res.winners.includes(id) ? 0 : n + 1
      return n >= 3
    })
  }
  const who = (fn) => stats.filter(fn).map((s) => s.id)
  const badges = [
    { emoji: '⭐', name: 'Star on Top', hint: 'Win the first game of the day', by: firstWin?.res.winners ?? [] },
    { emoji: '🎅', name: 'Ho Ho Ho', hint: 'Win 3 games', by: who((s) => s.wins >= 3) },
    { emoji: '🛷', name: 'Sleigh Ride', hint: 'Win 3 in a row', by: who((s) => s.bestStreak >= 3) },
    { emoji: '🍪', name: 'Cookie Sampler', hint: 'Win 2 different games', by: who((s) => s.gamesWon >= 2) },
    { emoji: '🧣', name: 'By a Thread', hint: 'Win by 2 points or less', by: who((s) => nail(s.id)) },
    { emoji: '🪨', name: 'Lump of Coal', hint: 'Go 3 games without a win', by: who((s) => drought(s.id)) },
  ]

  return { log, stats, ranked, teams, h2h, holders, tied, badges }
}
