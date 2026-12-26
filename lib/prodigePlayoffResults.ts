import { CHESSCOM_USER_AGENT, fetchPlayerSnapshot } from "./chesscom"
import { getDb, isMongoConfigured } from "./mongodb"
import {
  PRODIGE_PLAYOFF_EXTRA_GAMES,
  PRODIGE_PLAYOFF_FORFEITS,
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
  type ProdigePlayoffPlayerGame,
  type ProdigePlayoffPlayerMatch,
  type ProdigePlayoffPlayerView,
  type ProdigePlayoffStandingView,
} from "./prodigePlayoffs"

const COLLECTION = "prodige_league_playoffs"
const STORE_ID = "2026-phase-2"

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

type StoredPlayer = {
  username: string
  rating: number | null
  avatarUrl: string | null
}

type StoredPlayoffs = {
  id: string
  games: StoredGame[]
  players: StoredPlayer[]
  complete: boolean
  syncedAt: Date
}

type PlayerCard = StoredPlayer

type PlayoffSeed = (typeof PRODIGE_PLAYOFF_MATCHES)[number]["left"]

let completePage: ProdigePlayoffPage | null = null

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
  const card =
    cards.get(usernameKey(seed.username)) ??
    cards.get(usernameKey(seed.displayName))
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
  seed: (typeof PRODIGE_PLAYOFF_MATCHES)[number],
): StoredGame[] {
  const left = usernameKey(seed.left.username)
  const right = usernameKey(seed.right.username)
  const paired = games.filter((game) => {
    const white = usernameKey(game.white.username)
    const black = usernameKey(game.black.username)
    return (
      (white === left && black === right) ||
      (white === right && black === left)
    )
  })
  if (!seed.gameUrls) return paired
  const byUrl = new Map(paired.map((game) => [game.url, game]))
  return seed.gameUrls
    .map((url) => byUrl.get(url))
    .filter((game): game is StoredGame => Boolean(game))
}

function withOfficialGames(games: StoredGame[]): StoredGame[] {
  const byUrl = new Map(games.map((game) => [game.url, game]))
  for (const extra of PRODIGE_PLAYOFF_EXTRA_GAMES) {
    if (!byUrl.has(extra.url)) byUrl.set(extra.url, extra)
  }
  return [...byUrl.values()].sort((a, b) => {
    const left = a.endTime ?? 0
    const right = b.endTime ?? 0
    return left - right
  })
}

function missingOfficialGames(games: StoredGame[]): boolean {
  const urls = new Set(games.map((game) => game.url))
  return PRODIGE_PLAYOFF_EXTRA_GAMES.some((game) => !urls.has(game.url))
}

function matchGamesOnly(games: StoredGame[]): StoredGame[] {
  return games.filter((game) =>
    PRODIGE_PLAYOFF_MATCHES.some((seed) => {
      const left = usernameKey(seed.left.username)
      const right = usernameKey(seed.right.username)
      const white = usernameKey(game.white.username)
      const black = usernameKey(game.black.username)
      return (
        (white === left && black === right) ||
        (white === right && black === left)
      )
    }),
  )
}

function isCompleteSnapshot(games: StoredGame[]): boolean {
  return PRODIGE_PLAYOFF_MATCHES.every(
    (seed) => scheduledGames(seed, games).length === seed.games,
  )
}

function cardsFromPlayers(
  players: StoredPlayer[] | undefined,
): Map<string, PlayerCard> {
  const cards = new Map<string, PlayerCard>()
  for (const player of players ?? []) {
    if (!player?.username) continue
    const card = {
      username: player.username,
      rating: typeof player.rating === "number" ? player.rating : null,
      avatarUrl: player.avatarUrl ?? null,
    }
    cards.set(usernameKey(player.username), card)
    cards.set(usernameKey(playoffDisplayName(player.username)), card)
  }
  return cards
}

function storedPlayersNeedRefresh(players: StoredPlayer[]): boolean {
  const cards = cardsFromPlayers(players)
  const missingPlayer = playoffUsernames().some(
    (username) => !cards.has(usernameKey(username)),
  )
  if (missingPlayer) return true
  return playoffUsernames().every(
    (username) => !cards.get(usernameKey(username))?.avatarUrl,
  )
}

function playersFromCards(cards: Map<string, PlayerCard>): StoredPlayer[] {
  return playoffUsernames().map((username) => {
    const card = cards.get(usernameKey(username))
    return {
      username,
      rating: card?.rating ?? null,
      avatarUrl: card?.avatarUrl ?? null,
    }
  })
}

function forfeitsForMatch(matchId: number) {
  return PRODIGE_PLAYOFF_FORFEITS.filter((forfeit) => forfeit.matchId === matchId)
}

function scheduledGames(
  seed: (typeof PRODIGE_PLAYOFF_MATCHES)[number],
  games: StoredGame[],
): Array<StoredGame | { forfeitWinner: string }> {
  const chessGames = gamesForMatch(games, seed)
  const forfeits = forfeitsForMatch(seed.id)
  const scheduled: Array<StoredGame | { forfeitWinner: string }> = []
  let chessIndex = 0
  for (let gameNumber = 1; gameNumber <= seed.games; gameNumber += 1) {
    const forfeit = forfeits.find((entry) => entry.gameNumber === gameNumber)
    if (forfeit) {
      scheduled.push({ forfeitWinner: forfeit.winner })
      continue
    }
    const chessGame = chessGames[chessIndex]
    if (!chessGame) break
    scheduled.push(chessGame)
    chessIndex += 1
  }
  return scheduled
}

function matchStatus(
  gamesPlayed: number,
  gamesPerMatch: number,
  leftPoints: number,
  rightPoints: number,
): ProdigePlayoffMatchStatus {
  if (gamesPlayed === 0) return "upcoming"
  if (gamesPlayed < gamesPerMatch) return "in_progress"
  if (leftPoints === rightPoints) return "tied"
  return "finished"
}

function buildMatch(
  seed: (typeof PRODIGE_PLAYOFF_MATCHES)[number],
  games: StoredGame[],
  cards: Map<string, PlayerCard>,
): ProdigePlayoffMatchView {
  const matchGames = scheduledGames(seed, games)
  let leftTotal = 0
  let rightTotal = 0
  const views: ProdigePlayoffGameView[] = matchGames.map((game, index) => {
    if ("forfeitWinner" in game) {
      const leftWon =
        usernameKey(game.forfeitWinner) === usernameKey(seed.left.username)
      const leftPoints = leftWon ? 1 : 0
      const rightPoints = leftWon ? 0 : 1
      leftTotal += leftPoints
      rightTotal += rightPoints
      return {
        number: index + 1,
        url: null,
        endTime: null,
        white: seed.left.displayName,
        black: seed.right.displayName,
        whiteRating: null,
        blackRating: null,
        score: leftWon ? "1–0" : "0–1",
        leftPoints,
        rightPoints,
        leftTotal,
        rightTotal,
        forfeit: true,
      }
    }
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
      forfeit: false,
    }
  })

  const status = matchStatus(views.length, seed.games, leftTotal, rightTotal)
  const left = playerView(seed.left, cards, leftTotal)
  const right = playerView(seed.right, cards, rightTotal)
  const winner =
    status === "finished"
      ? leftTotal > rightTotal
        ? left.username
        : right.username
      : null

  return {
    id: seed.id,
    gamesPerMatch: seed.games,
    status,
    left,
    right,
    games: views,
    winner,
  }
}

function buildStandings(
  matches: ProdigePlayoffMatchView[],
): ProdigePlayoffStandingView[] {
  const byPlayer = new Map<string, ProdigePlayoffStandingView>()
  for (const match of matches) {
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
      const key = player.username.toLowerCase()
      const current = byPlayer.get(key)
      byPlayer.set(key, {
        rank: 0,
        username: player.username,
        rating: player.rating,
        avatarUrl: player.avatarUrl,
        points: (current?.points ?? 0) + player.points,
        played: (current?.played ?? 0) + match.games.length,
        wins: (current?.wins ?? 0) + wins,
        draws: (current?.draws ?? 0) + draws,
        losses: (current?.losses ?? 0) + losses,
      })
    }
    tally(match.left, "left")
    tally(match.right, "right")
  }
  const rows = [...byPlayer.values()]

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
    buildMatch(seed, withOfficialGames(games), cards),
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

function normalizeStored(doc: StoredPlayoffs | null): StoredPlayoffs | null {
  if (!doc || !Array.isArray(doc.games)) return null
  return {
    id: STORE_ID,
    games: doc.games,
    players: Array.isArray(doc.players) ? doc.players : [],
    complete:
      (Boolean(doc.complete) || isCompleteSnapshot(doc.games)) &&
      isCompleteSnapshot(withOfficialGames(doc.games)),
    syncedAt: doc.syncedAt instanceof Date ? doc.syncedAt : new Date(0),
  }
}

async function readStored(): Promise<StoredPlayoffs | null> {
  if (!isMongoConfigured()) return null
  const db = await getDb()
  if (!db) return null
  const doc = await db.collection<StoredPlayoffs>(COLLECTION).findOne({ id: STORE_ID })
  return normalizeStored(doc)
}

async function writeStored(
  games: StoredGame[],
  players: StoredPlayer[],
): Promise<void> {
  if (!isMongoConfigured()) {
    throw new Error("mongo-unconfigured")
  }
  const db = await getDb()
  if (!db) throw new Error("mongo-unavailable")
  const complete = isCompleteSnapshot(withOfficialGames(games))
  await db.collection<StoredPlayoffs>(COLLECTION).updateOne(
    { id: STORE_ID },
    {
      $set: {
        id: STORE_ID,
        games,
        players,
        complete,
        syncedAt: new Date(),
      },
    },
    { upsert: true },
  )
}

function pageFromStored(
  stored: StoredPlayoffs,
  noticeCode: ProdigePlayoffPage["noticeCode"],
): ProdigePlayoffPage {
  return buildPage(stored.games, cardsFromPlayers(stored.players), noticeCode)
}

async function withOfficialStoredGames(
  stored: StoredPlayoffs,
): Promise<StoredPlayoffs> {
  if (!missingOfficialGames(stored.games)) return stored
  const games = withOfficialGames(stored.games)
  try {
    await writeStored(games, stored.players)
  } catch {
    // Serve the official extra games even if the snapshot cannot be updated.
  }
  return {
    ...stored,
    games,
    complete: isCompleteSnapshot(games),
  }
}

async function withPlayerCards(stored: StoredPlayoffs): Promise<StoredPlayoffs> {
  if (!storedPlayersNeedRefresh(stored.players)) return stored
  const cards = await loadPlayerCards().catch(
    () => new Map<string, PlayerCard>(),
  )
  if (cards.size === 0) return stored
  const players = playersFromCards(cards)
  try {
    await writeStored(stored.games, players)
  } catch {
    // Serve the fetched cards even if the snapshot cannot be updated.
  }
  return { ...stored, players }
}

/** Finished playoffs are served from memory or the database. Chess.com is used only to fill a missing snapshot. */
export async function loadProdigePlayoffResults(): Promise<ProdigePlayoffPage> {
  if (completePage) return completePage

  const stored = await readStored().catch(() => null)
  if (stored?.complete) {
    const withGames = await withOfficialStoredGames(stored)
    const filled = await withPlayerCards(withGames)
    const page = pageFromStored(filled, null)
    if (!storedPlayersNeedRefresh(filled.players)) completePage = page
    return page
  }

  const cards = await loadPlayerCards().catch(
    () => new Map<string, PlayerCard>(),
  )

  try {
    const games = withOfficialGames(matchGamesOnly(await fetchPlayoffGames()))
    const players = playersFromCards(cards)
    let noticeCode: ProdigePlayoffPage["noticeCode"] = null
    try {
      await writeStored(games, players)
    } catch {
      noticeCode = "saveFailed"
    }
    const page = buildPage(games, cards, noticeCode)
    if (
      !noticeCode &&
      isCompleteSnapshot(games) &&
      !storedPlayersNeedRefresh(players)
    ) {
      completePage = page
    }
    return page
  } catch {
    if (stored?.games.length) {
      return pageFromStored(
        await withPlayerCards(await withOfficialStoredGames(stored)),
        "stale",
      )
    }
    return buildPage([], cards, "loadFailed")
  }
}

function resultFromPoints(points: number): ProdigePlayoffGameResult {
  if (points === 1) return "win"
  if (points === 0.5) return "draw"
  return "loss"
}

function playoffGamesForPlayer(
  match: ProdigePlayoffMatchView,
  side: "left" | "right",
): ProdigePlayoffPlayerGame[] {
  const player = side === "left" ? match.left : match.right
  const opponent = side === "left" ? match.right : match.left
  return match.games.map((game) => {
    const points = side === "left" ? game.leftPoints : game.rightPoints
    if (game.forfeit) {
      return {
        number: game.number,
        url: null,
        endTime: null,
        color: null,
        rating: player.rating,
        opponent: opponent.username,
        opponentRating: opponent.rating,
        score: points === 1 ? "1–0" : "0–1",
        result: resultFromPoints(points),
        forfeit: true,
      }
    }
    const playerIsWhite =
      game.white.toLowerCase() === player.username.toLowerCase()
    return {
      number: game.number,
      url: game.url,
      endTime: game.endTime,
      color: playerIsWhite ? "white" : "black",
      rating: playerIsWhite ? game.whiteRating : game.blackRating,
      opponent: opponent.username,
      opponentRating: playerIsWhite ? game.blackRating : game.whiteRating,
      score: game.score,
      result: resultFromPoints(points),
      forfeit: false,
    }
  })
}

function playerMatchFromView(
  match: ProdigePlayoffMatchView,
  key: string,
): ProdigePlayoffPlayerMatch | null {
  if (match.games.length === 0) return null
  const side = match.left.username.toLowerCase() === key ? "left" : "right"
  const player = side === "left" ? match.left : match.right
  const opponent = side === "left" ? match.right : match.left
  const games = playoffGamesForPlayer(match, side)
  return {
    matchId: match.id,
    opponent: opponent.username,
    opponentRating: opponent.rating,
    points: player.points,
    opponentPoints: opponent.points,
    wins: games.filter((game) => game.result === "win").length,
    draws: games.filter((game) => game.result === "draw").length,
    losses: games.filter((game) => game.result === "loss").length,
    won:
      match.winner != null &&
      match.winner.toLowerCase() === player.username.toLowerCase(),
    games,
  }
}

/** Playoff matches for one player, read from the saved second-phase snapshot. */
export async function loadProdigePlayoffPlayer(
  usernameRaw: string,
): Promise<ProdigePlayoffPlayerMatch[]> {
  const key = usernameRaw.trim().toLowerCase()
  if (!key) return []
  const page = await loadProdigePlayoffResults()
  return page.matches
    .filter(
      (entry) =>
        entry.left.username.toLowerCase() === key ||
        entry.right.username.toLowerCase() === key,
    )
    .map((match) => playerMatchFromView(match, key))
    .filter((match): match is ProdigePlayoffPlayerMatch => match != null)
}
