import { CHESSCOM_USER_AGENT, fetchPlayerSnapshot } from "./chesscom"
import { getDb, isMongoConfigured } from "./mongodb"
import {
  PRODIGE_FINALS_BLITZ_GAMES,
  PRODIGE_FINALS_GAMES,
  PRODIGE_FINALS_GAMES_PER_PLAYER,
  PRODIGE_FINALS_MATCHES,
  PRODIGE_FINALS_OVER,
  PRODIGE_FINALS_PLAYERS,
  PRODIGE_FINALS_RAPID_GAMES,
  PRODIGE_FINALS_RAPID_MINUTES,
  PRODIGE_FINALS_BLITZ_MINUTES,
  PRODIGE_FINALS_START_UNIX,
  PRODIGE_FINALS_TOTAL_GAMES,
  finalsDisplayName,
  finalsGameKind,
  finalsGameMinutes,
  finalsKindFromMinutes,
  finalsMinutesFromTimeControl,
  finalsUsernames,
  listedFinalsGameUrls,
  normalizeChesscomGameUrl,
  type ProdigeFinalsGameResult,
  type ProdigeFinalsGameView,
  type ProdigeFinalsMatchStatus,
  type ProdigeFinalsMatchView,
  type ProdigeFinalsPage,
  type ProdigeFinalsPlayerGame,
  type ProdigeFinalsPlayerMatch,
  type ProdigeFinalsPlayerView,
  type ProdigeFinalsStandingView,
} from "./prodigeFinals"

const COLLECTION = "prodige_league_finals"
const STORE_ID = "2026-echecs-dor"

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

type StoredFinals = {
  id: string
  games: StoredGame[]
  players: StoredPlayer[]
  complete: boolean
  syncedAt: Date
}

type PlayerCard = StoredPlayer

type CallbackPlayer = {
  username?: string
  rating?: number
  color?: string
}

type CallbackGame = {
  isFinished?: boolean
  endTime?: number
  gameEndReason?: string
  colorOfWinner?: string | null
  pgnHeaders?: {
    White?: string
    Black?: string
    Result?: string
    WhiteElo?: string | number
    BlackElo?: string | number
    TimeControl?: string
  }
}

let completePage: ProdigeFinalsPage | null = null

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

function outcome(result: string): ProdigeFinalsGameResult | null {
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

function pointsFor(result: ProdigeFinalsGameResult): number {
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

function monthsFromStart(now = new Date()): Array<{ year: number; month: number }> {
  const start = new Date(PRODIGE_FINALS_START_UNIX * 1000)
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

function normalizeArchiveGame(game: ApiGame): StoredGame | null {
  const url =
    typeof game.url === "string" ? normalizeChesscomGameUrl(game.url) : null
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
  return {
    url,
    endTime,
    timeControl: game.time_control ?? null,
    white: {
      username: whiteName,
      rating: typeof game.white?.rating === "number" ? game.white.rating : null,
      result: whiteResult,
    },
    black: {
      username: blackName,
      rating: typeof game.black?.rating === "number" ? game.black.rating : null,
      result: blackResult,
    },
  }
}

function parseElo(value: string | number | undefined): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function resultsFromCallback(game: CallbackGame): {
  white: string
  black: string
} | null {
  const result = game.pgnHeaders?.Result
  const reason = game.gameEndReason || "lose"
  if (result === "1-0" || game.colorOfWinner === "white") {
    return { white: "win", black: reason }
  }
  if (result === "0-1" || game.colorOfWinner === "black") {
    return { white: reason, black: "win" }
  }
  if (result === "1/2-1/2" || result === "½-½") {
    const draw = DRAW_RESULTS.has(reason) ? reason : "agreed"
    return { white: draw, black: draw }
  }
  return null
}

function normalizeCallbackGame(
  url: string,
  payload: unknown,
): StoredGame | null {
  if (!payload || typeof payload !== "object") return null
  const data = payload as {
    game?: CallbackGame
    players?: { top?: CallbackPlayer; bottom?: CallbackPlayer }
  }
  const game = data.game
  if (!game?.isFinished) return null
  const headers = game.pgnHeaders
  const whiteName = headers?.White?.trim()
  const blackName = headers?.Black?.trim()
  const results = resultsFromCallback(game)
  if (!whiteName || !blackName || !results) return null
  if (!outcome(results.white) || !outcome(results.black)) return null
  const top = data.players?.top
  const bottom = data.players?.bottom
  const ratingFor = (username: string, elo: string | number | undefined) => {
    const fromHeader = parseElo(elo)
    if (fromHeader != null) return fromHeader
    if (top?.username && usernameKey(top.username) === usernameKey(username)) {
      return typeof top.rating === "number" ? top.rating : null
    }
    if (
      bottom?.username &&
      usernameKey(bottom.username) === usernameKey(username)
    ) {
      return typeof bottom.rating === "number" ? bottom.rating : null
    }
    return null
  }
  return {
    url,
    endTime:
      typeof game.endTime === "number" && Number.isFinite(game.endTime)
        ? game.endTime
        : null,
    timeControl: headers?.TimeControl ?? null,
    white: {
      username: whiteName,
      rating: ratingFor(whiteName, headers?.WhiteElo),
      result: results.white,
    },
    black: {
      username: blackName,
      rating: ratingFor(blackName, headers?.BlackElo),
      result: results.black,
    },
  }
}

async function fetchArchiveGames(): Promise<Map<string, StoredGame>> {
  const byUrl = new Map<string, StoredGame>()
  const months = monthsFromStart()
  await Promise.all(
    finalsUsernames().map(async (username) => {
      for (const { year, month } of months) {
        const mm = String(month).padStart(2, "0")
        const payload = (await getJson(
          `https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/${year}/${mm}`,
        )) as { games?: ApiGame[] } | null
        if (!payload || !Array.isArray(payload.games)) continue
        for (const game of payload.games) {
          const stored = normalizeArchiveGame(game)
          if (stored) byUrl.set(stored.url, stored)
        }
      }
    }),
  )
  return byUrl
}

async function fetchCallbackGame(url: string): Promise<StoredGame | null> {
  const id = url.split("/").pop()
  if (!id) return null
  const payload = await getJson(
    `https://www.chess.com/callback/live/game/${encodeURIComponent(id)}`,
  )
  return normalizeCallbackGame(url, payload)
}

async function fetchListedGames(
  urls: string[],
  known: Map<string, StoredGame>,
): Promise<StoredGame[]> {
  const missing = urls.filter((url) => !known.has(url))
  if (missing.length === 0) {
    return urls
      .map((url) => known.get(url))
      .filter((game): game is StoredGame => Boolean(game))
  }

  const archives = await fetchArchiveGames().catch(
    () => new Map<string, StoredGame>(),
  )
  for (const [url, game] of archives) known.set(url, game)

  await Promise.all(
    urls
      .filter((url) => !known.has(url))
      .map(async (url) => {
        const game = await fetchCallbackGame(url).catch(() => null)
        if (game) known.set(url, game)
      }),
  )

  return urls
    .map((url) => known.get(url))
    .filter((game): game is StoredGame => Boolean(game))
}

async function loadPlayerCards(): Promise<Map<string, PlayerCard>> {
  const cards = new Map<string, PlayerCard>()
  await Promise.all(
    PRODIGE_FINALS_PLAYERS.map(async (seed) => {
      const snapshot = await fetchPlayerSnapshot(seed.username)
      cards.set(usernameKey(seed.username), {
        username: snapshot.username || seed.username,
        rating: snapshot.rapid ?? seed.rating,
        avatarUrl: snapshot.avatarUrl,
      })
    }),
  )
  return cards
}

function playerView(
  seed: (typeof PRODIGE_FINALS_PLAYERS)[number],
  cards: Map<string, PlayerCard>,
  points: number,
): ProdigeFinalsPlayerView {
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
  seed: (typeof PRODIGE_FINALS_MATCHES)[number],
): StoredGame[] {
  const left = usernameKey(seed.left.username)
  const right = usernameKey(seed.right.username)
  const byUrl = new Map(games.map((game) => [game.url, game]))
  return seed.gameUrls
    .map((raw) => normalizeChesscomGameUrl(raw))
    .filter((url): url is string => Boolean(url))
    .map((url) => byUrl.get(url))
    .filter((game): game is StoredGame => {
      if (!game) return false
      const white = usernameKey(game.white.username)
      const black = usernameKey(game.black.username)
      return (
        (white === left && black === right) ||
        (white === right && black === left)
      )
    })
    .slice(0, PRODIGE_FINALS_GAMES)
}

function matchStatus(
  gamesPlayed: number,
  leftPoints: number,
  rightPoints: number,
): ProdigeFinalsMatchStatus {
  if (gamesPlayed === 0) return "upcoming"
  if (!PRODIGE_FINALS_OVER && gamesPlayed < PRODIGE_FINALS_GAMES) {
    return "in_progress"
  }
  if (leftPoints === rightPoints) return "tied"
  return "finished"
}

function buildMatch(
  seed: (typeof PRODIGE_FINALS_MATCHES)[number],
  games: StoredGame[],
  cards: Map<string, PlayerCard>,
): ProdigeFinalsMatchView {
  const matchGames = gamesForMatch(games, seed)
  let leftTotal = 0
  let rightTotal = 0
  const views: ProdigeFinalsGameView[] = matchGames.map((game, index) => {
    const number = index + 1
    const playedMinutes = finalsMinutesFromTimeControl(game.timeControl)
    const minutes = playedMinutes ?? finalsGameMinutes(number)
    const kind =
      playedMinutes != null
        ? finalsKindFromMinutes(playedMinutes)
        : finalsGameKind(number)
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
      number,
      kind,
      minutes,
      url: game.url,
      endTime: game.endTime,
      white: finalsDisplayName(game.white.username),
      black: finalsDisplayName(game.black.username),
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

  return {
    id: seed.id,
    gamesPerMatch: PRODIGE_FINALS_GAMES,
    status,
    left,
    right,
    games: views,
    winner,
  }
}

function buildStandings(
  matches: ProdigeFinalsMatchView[],
  cards: Map<string, PlayerCard>,
): ProdigeFinalsStandingView[] {
  const byPlayer = new Map<string, ProdigeFinalsStandingView>()
  for (const seed of PRODIGE_FINALS_PLAYERS) {
    const view = playerView(seed, cards, 0)
    byPlayer.set(usernameKey(seed.displayName), {
      rank: 0,
      username: view.username,
      rating: view.rating,
      avatarUrl: view.avatarUrl,
      points: 0,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
    })
  }

  for (const match of matches) {
    const tally = (player: ProdigeFinalsPlayerView, side: "left" | "right") => {
      const current = byPlayer.get(usernameKey(player.username))
      if (!current) return
      let wins = 0
      let draws = 0
      let losses = 0
      for (const game of match.games) {
        const points = side === "left" ? game.leftPoints : game.rightPoints
        if (points === 1) wins += 1
        else if (points === 0.5) draws += 1
        else losses += 1
      }
      byPlayer.set(usernameKey(player.username), {
        ...current,
        rating: player.rating,
        avatarUrl: player.avatarUrl,
        points: current.points + player.points,
        played: current.played + match.games.length,
        wins: current.wins + wins,
        draws: current.draws + draws,
        losses: current.losses + losses,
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
  noticeCode: ProdigeFinalsPage["noticeCode"],
): ProdigeFinalsPage {
  const matches = PRODIGE_FINALS_MATCHES.map((seed) =>
    buildMatch(seed, games, cards),
  )
  return {
    rapidGames: PRODIGE_FINALS_RAPID_GAMES,
    blitzGames: PRODIGE_FINALS_BLITZ_GAMES,
    rapidMinutes: PRODIGE_FINALS_RAPID_MINUTES,
    blitzMinutes: PRODIGE_FINALS_BLITZ_MINUTES,
    gamesPerMatch: PRODIGE_FINALS_GAMES,
    gamesPerPlayer: PRODIGE_FINALS_GAMES_PER_PLAYER,
    totalGames: PRODIGE_FINALS_TOTAL_GAMES,
    noticeCode,
    players: PRODIGE_FINALS_PLAYERS.map((seed) => playerView(seed, cards, 0)),
    matches,
    standings: buildStandings(matches, cards),
  }
}

function listedUrls(): string[] {
  return listedFinalsGameUrls()
    .map((url) => normalizeChesscomGameUrl(url))
    .filter((url): url is string => Boolean(url))
}

function isCompleteSnapshot(games: StoredGame[]): boolean {
  const urls = listedUrls()
  if (!PRODIGE_FINALS_OVER && urls.length < PRODIGE_FINALS_TOTAL_GAMES) {
    return false
  }
  if (urls.length === 0) return false
  const stored = new Set(games.map((game) => game.url))
  return urls.every((url) => stored.has(url))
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
    cards.set(usernameKey(finalsDisplayName(player.username)), card)
  }
  return cards
}

function storedPlayersNeedRefresh(players: StoredPlayer[]): boolean {
  const cards = cardsFromPlayers(players)
  const missingPlayer = finalsUsernames().some(
    (username) => !cards.has(usernameKey(username)),
  )
  if (missingPlayer) return true
  return finalsUsernames().every(
    (username) => !cards.get(usernameKey(username))?.avatarUrl,
  )
}

function playersFromCards(cards: Map<string, PlayerCard>): StoredPlayer[] {
  return finalsUsernames().map((username) => {
    const card = cards.get(usernameKey(username))
    return {
      username,
      rating: card?.rating ?? null,
      avatarUrl: card?.avatarUrl ?? null,
    }
  })
}

function normalizeStored(doc: StoredFinals | null): StoredFinals | null {
  if (!doc || !Array.isArray(doc.games)) return null
  return {
    id: STORE_ID,
    games: doc.games,
    players: Array.isArray(doc.players) ? doc.players : [],
    complete: Boolean(doc.complete) && isCompleteSnapshot(doc.games),
    syncedAt: doc.syncedAt instanceof Date ? doc.syncedAt : new Date(0),
  }
}

async function readStored(): Promise<StoredFinals | null> {
  if (!isMongoConfigured()) return null
  const db = await getDb()
  if (!db) return null
  const doc = await db
    .collection<StoredFinals>(COLLECTION)
    .findOne({ id: STORE_ID })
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
  await db.collection<StoredFinals>(COLLECTION).updateOne(
    { id: STORE_ID },
    {
      $set: {
        id: STORE_ID,
        games,
        players,
        complete: isCompleteSnapshot(games),
        syncedAt: new Date(),
      },
    },
    { upsert: true },
  )
}

function missingListedGames(games: StoredGame[]): boolean {
  const stored = new Set(games.map((game) => game.url))
  return listedUrls().some((url) => !stored.has(url))
}

async function withPlayerCards(stored: StoredFinals): Promise<StoredFinals> {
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

async function withListedGames(stored: StoredFinals): Promise<StoredFinals> {
  if (!missingListedGames(stored.games)) return stored
  const known = new Map(stored.games.map((game) => [game.url, game]))
  const fetched = await fetchListedGames(listedUrls(), known)
  const byUrl = new Map(stored.games.map((game) => [game.url, game]))
  for (const game of fetched) byUrl.set(game.url, game)
  const games = [...byUrl.values()]
  try {
    await writeStored(games, stored.players)
  } catch {
    // Serve the fetched games even if the snapshot cannot be updated.
  }
  return {
    ...stored,
    games,
    complete: isCompleteSnapshot(games),
  }
}

/** Finals games are counted only from the Chess.com links listed on each match. */
export async function loadProdigeFinalsResults(): Promise<ProdigeFinalsPage> {
  if (completePage) return completePage

  const stored = await readStored().catch(() => null)
  if (stored) {
    const withGames = await withListedGames(stored)
    const filled = await withPlayerCards(withGames)
    const page = buildPage(
      filled.games,
      cardsFromPlayers(filled.players),
      null,
    )
    if (
      filled.complete &&
      !storedPlayersNeedRefresh(filled.players)
    ) {
      completePage = page
    }
    return page
  }

  const cards = await loadPlayerCards().catch(
    () => new Map<string, PlayerCard>(),
  )
  const urls = listedUrls()
  let games: StoredGame[] = []
  let noticeCode: ProdigeFinalsPage["noticeCode"] = null
  if (urls.length > 0) {
    try {
      games = await fetchListedGames(urls, new Map())
    } catch {
      noticeCode = "loadFailed"
    }
  }
  const players = playersFromCards(cards)
  try {
    await writeStored(games, players)
  } catch {
    noticeCode = noticeCode ?? "saveFailed"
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
}

function resultFromPoints(points: number): ProdigeFinalsGameResult {
  if (points === 1) return "win"
  if (points === 0.5) return "draw"
  return "loss"
}

function finalsGamesForPlayer(
  match: ProdigeFinalsMatchView,
  side: "left" | "right",
): ProdigeFinalsPlayerGame[] {
  const player = side === "left" ? match.left : match.right
  const opponent = side === "left" ? match.right : match.left
  const played = match.games.map((game) => {
    const points = side === "left" ? game.leftPoints : game.rightPoints
    const playerIsWhite =
      game.white.toLowerCase() === player.username.toLowerCase()
    return {
      number: game.number,
      kind: game.kind,
      minutes: game.minutes,
      url: game.url,
      endTime: game.endTime,
      color: playerIsWhite ? ("white" as const) : ("black" as const),
      rating: playerIsWhite ? game.whiteRating : game.blackRating,
      opponent: opponent.username,
      opponentRating: playerIsWhite ? game.blackRating : game.whiteRating,
      score: game.score,
      result: resultFromPoints(points),
    }
  })
  if (PRODIGE_FINALS_OVER) return played
  const pending: ProdigeFinalsPlayerGame[] = []
  for (let number = played.length + 1; number <= match.gamesPerMatch; number += 1) {
    pending.push({
      number,
      kind: finalsGameKind(number),
      minutes: finalsGameMinutes(number),
      url: null,
      endTime: null,
      color: null,
      rating: player.rating,
      opponent: opponent.username,
      opponentRating: opponent.rating,
      score: "—",
      result: null,
    })
  }
  return [...played, ...pending]
}

/** Finals matches for one qualified player. */
export async function loadProdigeFinalsPlayer(
  usernameRaw: string,
): Promise<ProdigeFinalsPlayerMatch[]> {
  const key = usernameRaw.trim().toLowerCase()
  if (!key) return []
  const qualified = PRODIGE_FINALS_PLAYERS.some(
    (player) =>
      player.username === key || player.displayName.toLowerCase() === key,
  )
  if (!qualified) return []
  const page = await loadProdigeFinalsResults()
  return page.matches
    .filter(
      (entry) =>
        entry.left.username.toLowerCase() === key ||
        entry.right.username.toLowerCase() === key,
    )
    .map((match) => {
      const side = match.left.username.toLowerCase() === key ? "left" : "right"
      const player = side === "left" ? match.left : match.right
      const opponent = side === "left" ? match.right : match.left
      const games = finalsGamesForPlayer(match, side)
      const played = games.filter((game) => game.result != null)
      return {
        matchId: match.id,
        opponent: opponent.username,
        opponentRating: opponent.rating,
        points: player.points,
        opponentPoints: opponent.points,
        wins: played.filter((game) => game.result === "win").length,
        draws: played.filter((game) => game.result === "draw").length,
        losses: played.filter((game) => game.result === "loss").length,
        won:
          match.winner != null &&
          match.winner.toLowerCase() === player.username.toLowerCase(),
        games,
      }
    })
}
