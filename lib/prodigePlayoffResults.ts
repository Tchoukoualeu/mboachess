import { CHESSCOM_USER_AGENT, fetchPlayerSnapshot } from "./chesscom"
import { getDb, isMongoConfigured } from "./mongodb"
import {
  PRODIGE_PLAYOFF_GAMES,
  PRODIGE_PLAYOFF_MATCHES,
  PRODIGE_PLAYOFF_MINUTES,
  PRODIGE_PLAYOFF_START_UNIX,
  playoffDisplayName,
  playoffUsernames,
  type ProdigePlayoffGameResult,
  type ProdigePlayoffGameView,
  type ProdigePlayoffMatchStatus,
  type ProdigePlayoffMatchView,
  type ProdigePlayoffPage,
  type ProdigePlayoffPlayerView,
  type ProdigePlayoffStandingView,
} from "./prodigePlayoffs"

const COLLECTION = "prodige_league_playoffs"
const STORE_ID = "2026-phase-2"
const CACHE_MS = 30_000

const DRAW_RESULTS = new Set([
  "agreed",
  "repetition",
  "stalemate",
  "insufficient",
  "50move",
  "timevsinsufficient",
])

type ApiSide = {
  username?: string
  rating?: number
  result?: string
}

type ApiGame = {
  url?: string
  end_time?: number
  time_control?: string
  white?: ApiSide
  black?: ApiSide
}

type StoredSide = {
  username: string
  rating: number | null
  result: string
}

type StoredGame = {
  url: string
  endTime: number | null
  timeControl: string | null
  white: StoredSide
  black: StoredSide
}

type StoredPlayoffs = {
  id: string
  games: StoredGame[]
  syncedAt: Date
}

type PlayerCard = {
  username: string
  rating: number | null
  avatarUrl: string | null
}

type PlayoffSeed = (typeof PRODIGE_PLAYOFF_MATCHES)[number]["left"]

let cache: { at: number; page: ProdigePlayoffPage } | null = null

function headers(): HeadersInit {
  return { "User-Agent": CHESSCOM_USER_AGENT, Accept: "application/json" }
}

async function getJson(url: string): Promise<unknown | null> {
  const res = await fetch(url, { headers: headers(), cache: "no-store" })
  if (!res.ok) return null
  return res.json() as Promise<unknown>
}

function usernameKey(value: string): string {
  return value.trim().toLowerCase()
}

function profileUrl(username: string): string {
  return `https://www.chess.com/member/${encodeURIComponent(username)}`
}

function outcome(result: string): ProdigePlayoffGameResult | null {
  if (result === "win") return "win"
  if (DRAW_RESULTS.has(result)) return "draw"
  if (
    result === "checkmated" ||
    result === "resigned" ||
    result === "timeout" ||
    result === "abandoned" ||
    result === "lose"
  ) {
    return "loss"
  }
  return null
}

function pointsFor(result: ProdigePlayoffGameResult): number {
  if (result === "win") return 1
  if (result === "draw") return 0.5
  return 0
}

function gameScore(white: string, black: string): string {
  if (white === "win") return "1–0"
  if (black === "win") return "0–1"
  if (DRAW_RESULTS.has(white) && DRAW_RESULTS.has(black)) return "½–½"
  return "—"
}

/** 15-minute games: 900, 900+10, and the same with a delay. */
export function isFifteenMinuteControl(timeControl: string | undefined): boolean {
  if (!timeControl) return false
  const base = timeControl.split("|")[0]?.split("+")[0]
  return base === "900"
}

function monthsFromStart(now = new Date()): Array<{ year: number; month: number }> {
  const start = new Date(PRODIGE_PLAYOFF_START_UNIX * 1000)
  const months: Array<{ year: number; month: number }> = []
  let year = start.getUTCFullYear()
  let month = start.getUTCMonth() + 1
  const endYear = now.getUTCFullYear()
  const endMonth = now.getUTCMonth() + 1
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push({ year, month })
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
  }
  return months
}

function normalizeGame(game: ApiGame): StoredGame | null {
  const url = typeof game.url === "string" ? game.url : null
  const whiteName = game.white?.username?.trim()
  const blackName = game.black?.username?.trim()
  const whiteResult = game.white?.result
  const blackResult = game.black?.result
  if (!url || !whiteName || !blackName || !whiteResult || !blackResult) {
    return null
  }
  if (!outcome(whiteResult) || !outcome(blackResult)) return null
  const endTime =
    typeof game.end_time === "number" && Number.isFinite(game.end_time)
      ? game.end_time
      : null
  if (endTime != null && endTime < PRODIGE_PLAYOFF_START_UNIX) return null
  if (!isFifteenMinuteControl(game.time_control)) return null
  return {
    url,
    endTime,
    timeControl: game.time_control ?? null,
    white: {
      username: whiteName,
      rating:
        typeof game.white?.rating === "number" ? game.white.rating : null,
      result: whiteResult,
    },
    black: {
      username: blackName,
      rating:
        typeof game.black?.rating === "number" ? game.black.rating : null,
      result: blackResult,
    },
  }
}

async function fetchPlayerGames(
  username: string,
): Promise<{ ok: boolean; games: StoredGame[] }> {
  const months = monthsFromStart()
  const games: StoredGame[] = []
  let ok = false
  for (const { year, month } of months) {
    const mm = String(month).padStart(2, "0")
    const payload = (await getJson(
      `https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/${year}/${mm}`,
    )) as { games?: ApiGame[] } | null
    if (!payload || !Array.isArray(payload.games)) continue
    ok = true
    for (const game of payload.games) {
      const stored = normalizeGame(game)
      if (stored) games.push(stored)
    }
  }
  return { ok, games }
}

async function fetchPlayoffGames(): Promise<StoredGame[]> {
  const batches = await Promise.all(
    playoffUsernames().map((username) => fetchPlayerGames(username)),
  )
  if (batches.every((batch) => !batch.ok)) {
    throw new Error("chesscom-games")
  }
  const byUrl = new Map<string, StoredGame>()
  for (const game of batches.flatMap((batch) => batch.games)) {
    byUrl.set(game.url, game)
  }
  return [...byUrl.values()].sort((a, b) => {
    const left = a.endTime ?? 0
    const right = b.endTime ?? 0
    return left - right
  })
}

async function loadPlayerCards(): Promise<Map<string, PlayerCard>> {
  const cards = new Map<string, PlayerCard>()
  await Promise.all(
    PRODIGE_PLAYOFF_MATCHES.flatMap((match) => [match.left, match.right]).map(
      async (seed) => {
        const snapshot = await fetchPlayerSnapshot(seed.username)
        cards.set(usernameKey(seed.username), {
          username: snapshot.username || seed.username,
          rating: snapshot.rapid ?? seed.rating,
          avatarUrl: snapshot.avatarUrl,
        })
      },
    ),
  )
  return cards
}

function playerView(
  seed: PlayoffSeed,
  cards: Map<string, PlayerCard>,
  points: number,
): ProdigePlayoffPlayerView {
  const card = cards.get(usernameKey(seed.username))
  return {
    username: seed.displayName,
    rating: card?.rating ?? seed.rating,
    avatarUrl: card?.avatarUrl ?? null,
    profileUrl: profileUrl(seed.username),
    points,
  }
}

function gamesForMatch(
  games: StoredGame[],
  leftUsername: string,
  rightUsername: string,
): StoredGame[] {
  const left = usernameKey(leftUsername)
  const right = usernameKey(rightUsername)
  return games
    .filter((game) => {
      const white = usernameKey(game.white.username)
      const black = usernameKey(game.black.username)
      return (
        (white === left && black === right) ||
        (white === right && black === left)
      )
    })
    .slice(0, PRODIGE_PLAYOFF_GAMES)
}

function matchStatus(
  gamesPlayed: number,
  leftPoints: number,
  rightPoints: number,
): ProdigePlayoffMatchStatus {
  if (gamesPlayed === 0) return "upcoming"
  if (gamesPlayed < PRODIGE_PLAYOFF_GAMES) return "in_progress"
  if (leftPoints === rightPoints) return "tied"
  return "finished"
}

function buildMatch(
  seed: (typeof PRODIGE_PLAYOFF_MATCHES)[number],
  games: StoredGame[],
  cards: Map<string, PlayerCard>,
): ProdigePlayoffMatchView {
  const matchGames = gamesForMatch(
    games,
    seed.left.username,
    seed.right.username,
  )
  let leftTotal = 0
  let rightTotal = 0
  const views: ProdigePlayoffGameView[] = matchGames.map((game, index) => {
    const leftIsWhite =
      usernameKey(game.white.username) === usernameKey(seed.left.username)
    const leftResult = outcome(
      leftIsWhite ? game.white.result : game.black.result,
    )
    const rightResult = outcome(
      leftIsWhite ? game.black.result : game.white.result,
    )
    const leftPoints = leftResult ? pointsFor(leftResult) : 0
    const rightPoints = rightResult ? pointsFor(rightResult) : 0
    leftTotal += leftPoints
    rightTotal += rightPoints
    return {
      number: index + 1,
      url: game.url,
      endTime: game.endTime,
      white: playoffDisplayName(game.white.username),
      black: playoffDisplayName(game.black.username),
      whiteRating: game.white.rating,
      blackRating: game.black.rating,
      score: gameScore(game.white.result, game.black.result),
      leftPoints,
      rightPoints,
      leftTotal,
      rightTotal,
    }
  })

  const status = matchStatus(views.length, leftTotal, rightTotal)
  const left = playerView(seed.left, cards, leftTotal)
  const right = playerView(seed.right, cards, rightTotal)
  const winner =
    status === "finished"
      ? leftTotal > rightTotal
        ? left.username
        : right.username
      : null

  return { id: seed.id, status, left, right, games: views, winner }
}

function buildStandings(
  matches: ProdigePlayoffMatchView[],
): ProdigePlayoffStandingView[] {
  const rows = matches.flatMap((match) => {
    const tally = (player: ProdigePlayoffPlayerView, side: "left" | "right") => {
      let wins = 0
      let draws = 0
      let losses = 0
      for (const game of match.games) {
        const points = side === "left" ? game.leftPoints : game.rightPoints
        if (points === 1) wins += 1
        else if (points === 0.5) draws += 1
        else losses += 1
      }
      return {
        username: player.username,
        rating: player.rating,
        avatarUrl: player.avatarUrl,
        points: player.points,
        played: match.games.length,
        wins,
        draws,
        losses,
      }
    }
    return [tally(match.left, "left"), tally(match.right, "right")]
  })

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.wins !== a.wins) return b.wins - a.wins
    return (b.rating ?? 0) - (a.rating ?? 0)
  })

  return rows.map((row, index) => ({ ...row, rank: index + 1 }))
}

function buildPage(
  games: StoredGame[],
  cards: Map<string, PlayerCard>,
  noticeCode: ProdigePlayoffPage["noticeCode"],
): ProdigePlayoffPage {
  const matches = PRODIGE_PLAYOFF_MATCHES.map((seed) =>
    buildMatch(seed, games, cards),
  )
  return {
    startUnix: PRODIGE_PLAYOFF_START_UNIX,
    gamesPerMatch: PRODIGE_PLAYOFF_GAMES,
    minutes: PRODIGE_PLAYOFF_MINUTES,
    noticeCode,
    matches,
    standings: buildStandings(matches),
  }
}

async function readStored(): Promise<StoredPlayoffs | null> {
  if (!isMongoConfigured()) return null
  const db = await getDb()
  if (!db) return null
  return db.collection<StoredPlayoffs>(COLLECTION).findOne({ id: STORE_ID })
}

async function writeStored(games: StoredGame[]): Promise<void> {
  if (!isMongoConfigured()) return
  const db = await getDb()
  if (!db) return
  await db.collection<StoredPlayoffs>(COLLECTION).updateOne(
    { id: STORE_ID },
    { $set: { id: STORE_ID, games, syncedAt: new Date() } },
    { upsert: true },
  )
}

export async function loadProdigePlayoffResults(): Promise<ProdigePlayoffPage> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.page

  const cards = await loadPlayerCards().catch(
    () => new Map<string, PlayerCard>(),
  )

  try {
    const games = await fetchPlayoffGames()
    let noticeCode: ProdigePlayoffPage["noticeCode"] = null
    try {
      await writeStored(games)
    } catch {
      noticeCode = "saveFailed"
    }
    const page = buildPage(games, cards, noticeCode)
    cache = { at: Date.now(), page }
    return page
  } catch {
    const stored = await readStored().catch(() => null)
    if (stored?.games) {
      const page = buildPage(stored.games, cards, "stale")
      cache = { at: Date.now(), page }
      return page
    }
    const page = buildPage([], cards, "loadFailed")
    cache = { at: Date.now(), page }
    return page
  }
}
