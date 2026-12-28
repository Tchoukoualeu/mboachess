# mboachess

**mboachess** is the community site for chess in Cameroon. It tracks public Chess.com ratings and activity, lists clubs, tournaments, and creators, and hosts puzzles, ranking challenges, and the 2026 Prodige League.

Live site: [https://mboachess.com](https://mboachess.com)

The default language is French. English pages live under `/en`.

## What the site covers

| Page | Path | Purpose |
| --- | --- | --- |
| Players | `/` | Followed Chess.com players: blitz and rapid ratings, last seen, and an online estimate |
| Prodige League | `/prodige-league` | 2026 season hub: arenas, overall table, playoffs, and Échecs d’Or |
| Puzzles | `/puzzles` | Tactics from the public Lichess puzzle database |
| Top 100 | `/top-cameroon-chess-players` | Cameroon rankings on Chess.com, Lichess, and FIDE |
| Tournaments | `/tournaments` | Upcoming events, with a public submission form |
| Past online | `/tournaments/past-online` | Results from previous online tournaments |
| Rating speed run | `/rating-speed-run` | Timed Chess.com rating-gain challenges |
| Monthly gains | `/elo-gains` | Strongest monthly blitz and rapid progress among followed players |
| Clubs | `/clubs` | Local clubs, with a public submission form |
| Creators | `/content-creators` | Streams, channels, and social accounts |
| Chess Cameroon | `/chess-cameroon` | Short guide for people searching “chess cameroon” |
| Shop | `/merch` | Mboachess t-shirts and hoodie |

Visitors can add a Chess.com username, a tournament, a club, or a creator. Those submissions are stored in MongoDB.

## Prodige League 2026

The season runs from 15 November to 31 December 2026. Play is individual, online, on Chess.com.

1. Six qualification arenas
2. Overall table and Top 16
3. Masters des Prodiges (playoffs), then a fourth-place match so four players continue
4. Échecs d’Or: the four qualified players play a round robin

Échecs d’Or format: each of the six matches is one 5-minute blitz game plus three 10-minute rapid games (24 games, 12 per player). Games count only after a Chess.com URL is added to the matching `gameUrls` list in `lib/prodigeFinals.ts`, in that order.

Finished arena, playoff, and finals snapshots are stored in MongoDB. Chess.com is used to fill missing results.

## Stack

- [TanStack Start](https://tanstack.com/start) (TanStack Router + Vite + Nitro)
- React 19, TypeScript, Tailwind CSS 4
- MongoDB official driver
- `chess.js` for the puzzle board
- PostHog for product analytics

Routes live in `src/app/`. Page data is loaded in route loaders. Forms post to `/api/*` server routes.

## Data sources

- [Chess.com Published-Data API](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) for profiles, ratings, games, and tournaments
- Lichess and FIDE for the Cameroon Top 100 lists
- A local extract of the Lichess puzzle database in `server/puzzleData.ts`

A player is shown as online when the newest public activity is within about 15 minutes: profile `last_online`, or the last blitz, rapid, or bullet game. Chess.com does not expose a live online flag, so this is an estimate.

## Environment

Create `.env` or `.env.local`:

- **`MONGODB_URI`** — required for saved usernames, community submissions, Prodige League snapshots, speed runs, and daily Elo snapshots. Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or any MongoDB you control.
- **`MONGODB_DB_NAME`** — optional. Default database name is `mboachess`.
- **`CRON_SECRET`** — required for the daily Elo snapshot. The Vercel schedule `elo-snapshots` calls `GET /api/cron/elo-snapshots` at 22:00 UTC with `Authorization: Bearer <CRON_SECRET>`. The route rejects every request when the secret is missing.
- **`VITE_GITHUB_URL`** — optional override for the GitHub link.
- **`VITE_WHATSAPP_URL`** — optional override for the WhatsApp community link.

If `MONGODB_URI` is missing, public Chess.com and ranking pages still load. Forms and stored league results return 503.

Daily snapshots use Cameroon time (`Africa/Douala`). Tournament form times are stored in UTC; see `TIMEZONE.md`.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npm run build
npm start
```

`npm start` runs the Nitro server at `.output/server/index.mjs`.

## Player list

- Default followed names: `TRACKED_USERNAMES` in `lib/trackedPlayers.ts` (lowercase Chess.com usernames).
- Public submissions: `player_usernames` in MongoDB.
- Chess.com fetch logic: `lib/chesscom.ts`.
- Username validation and persistence: `lib/chesscomUsernames.ts` and `lib/mongodb.ts`.

## Project layout

```
src/app/          File routes and /api handlers
components/       Shared UI
lib/              Domain logic, Chess.com helpers, Mongo access
server/           Route loaders and server functions
locales/          French and English copy
public/           Static assets
```

## Deploy

Build with `npm run build` and run `npm start`. Deploy to any Node host, or use a Nitro preset for Vercel, Cloudflare, and similar platforms.

Set `MONGODB_URI`, optional `MONGODB_DB_NAME`, and `CRON_SECRET` in the host environment. If you use MongoDB Atlas, allow the deployment’s outbound IP, or `0.0.0.0/0` for serverless, in **Network Access**.

The production host is [https://www.mboachess.com](https://www.mboachess.com).

## Contributing

Open an issue to discuss an idea, or send a pull request with a short description of the change. Keep the scope focused and match the existing code style.

## License

This project is released under the [MIT License](LICENSE).
