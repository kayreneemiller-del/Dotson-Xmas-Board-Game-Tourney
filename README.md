# Sibling Showdown

Christmas board game tournament tracker for four players in two teams. Same stack and spirit as [for-play](https://github.com/kayreneemiller-del/for-play).

- **Log game**: pick or type a game, then enter scores, tap a winner, play as teams, or go co-op
- **Standings**: team and individual points, stats, head to head, badges, editable game log
- **Gifts**: prizes stay sealed until the champion is crowned; single-game gifts open right away
- **Players**: names, emoji and teams

```
npm install
npm run dev
npm test
npm run build
```

The build is one self-contained `dist/index.html`. Published as a Claude artifact with the `db` capability, scores are shared live. Hosted anywhere else, they stay in that browser's localStorage.
