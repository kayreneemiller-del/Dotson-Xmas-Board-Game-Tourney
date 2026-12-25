// Defaults only. Names, emoji and teams are editable in the Players tab.
export const DEFAULT_PLAYERS = [
  { id: 'kayla', name: 'Kayla', emoji: '🦋', team: 'a', color: '#5EEAD4' },
  { id: 'matt', name: 'Matt', emoji: '🎯', team: 'a', color: '#FF9DBB' },
  { id: 'mike', name: 'Mike', emoji: '🎲', team: 'b', color: '#8CCBFF' },
  { id: 'dani', name: 'Dani', emoji: '🌟', team: 'b', color: '#FFB861' },
]

// mode is how the game is usually logged; it can be changed for any round.
export const GAMES = [
  { name: 'Wingspan Americas', emoji: '🦅', mode: 'score' },
  { name: 'Azul', emoji: '🔷', mode: 'score' },
  { name: 'Harmonies', emoji: '🌿', mode: 'score' },
  { name: 'Splendor Duel', emoji: '💎', mode: 'winner', duel: true },
  { name: 'Sky Team', emoji: '✈️', mode: 'coop', duel: true },
  { name: 'Wingspan Pocket', emoji: '🐦', mode: 'score', duel: true },
  { name: '7 Wonders Duel', emoji: '🏛️', mode: 'winner', duel: true },
  { name: 'Jaipur', emoji: '🐪', mode: 'score', duel: true },
  { name: 'Patchwork', emoji: '🧵', mode: 'score', duel: true },
  { name: 'Lost Cities', emoji: '🗺️', mode: 'score', duel: true },
  { name: 'Onitama', emoji: '🥋', mode: 'winner', duel: true },
]

export const MODES = [
  { id: 'score', label: 'Enter scores' },
  { id: 'winner', label: 'Just the winner' },
  { id: 'teams', label: 'Teams' },
  { id: 'coop', label: 'Co-op' },
]

export const RULES = [
  ['Play any game', '+1'],
  ['Win it (alone or as a team)', '+3'],
  ['Tie for first', '+2 each'],
  ['Win a co-op together', '+2 each'],
  ['Second place, 3+ players with scores', '+1'],
  ['Double-points game', '×2 everything'],
]

export const AWARDS = [
  { id: 'champion', label: 'Champion', hint: 'Most points overall' },
  { id: 'team', label: 'Winning team', hint: 'Most points combined' },
  { id: 'runnerup', label: 'Runner-up', hint: 'Second in points' },
  { id: 'mostwins', label: 'Most wins', hint: 'Most games won' },
  { id: 'last', label: 'Last place', hint: 'Consolation prize' },
]
