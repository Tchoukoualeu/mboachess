import { CHESSCOM_USER_AGENT } from "./chesscom"
import { getDb, isMongoConfigured } from "./mongodb"
import {
  chesscomArenaUrl,
  formatArenaDate,
  getProdigeArena,
  PRODIGE_ARENAS,
  type ProdigeArenaDay,
  type ProdigeArenaView,
} from "./prodigeArenaSchedule"

const COLLECTION = "prodige_league_arenas"
const API_BASE = "https://api.chess.com/pub/tournament"

const DRAW_RESULTS = new Set([
  "agreed",
  "repetition",
  "stalemate",
  "insufficient",
  "50move",
  "timevsinsufficient",
])

type StoredPlayer = {
  username: string
  points: number
  place: number
}

type StoredSide = {
  username: string
  rating: number | null
  result: string
}

type StoredGame = {
  url: string
  endTime: number | null
  white: StoredSide
  black: StoredSide
}

type StoredArena = {
  chesscomId: string
  day: number
  name: string
  url: string
  status: string | null
  startTime: number | null
  finishTime: number | null
  players: StoredPlayer[]
  games: StoredGame[]
  syncedAt: Date
}

type ApiSide = {
  username?: string
  rating?: number
  result?: string
}

type ApiGame = {
  url?: string
  end_time?: number
  white?: ApiSide
  black?: ApiSide
}

type ApiPlayer = {
  username?: string
  points?: number
  place_finish?: number
}

type ApiRound = {
  players?: ApiPlayer[]
  games?: ApiGame[]
  groups?: unknown[]
}

type ApiTournament = {
  name?: string
  url?: string
  status?: string
  start_time?: number
  finish_time?: number
  rounds?: string[]
  code?: number
  message?: string
}

function headers(): HeadersInit {
  return { "User-Agent": CHESSCOM_USER_AGENT, Accept: "application/json" }
}

async function getJson(url: string): Promise<unknown | null> {
  const res = await fetch(url, { headers: headers(), cache: "no-store" })
  if (!res.ok) return null
  return res.json() as Promise<unknown>
}

function usernameOf(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed || null
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function gameScore(white: string, black: string): string {
  if (white === "win") return "1–0"
  if (black === "win") return "0–1"
  if (DRAW_RESULTS.has(white) && DRAW_RESULTS.has(black)) return "½–½"
  return "—"
}

function outcome(result: string): "win" | "draw" | "loss" {
  if (result === "win") return "win"
  if (DRAW_RESULTS.has(result)) return "draw"
  return "loss"
}

function formatWhen(unix: number | null): string | null {
  if (!unix) return null
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Douala",
  }).format(new Date(unix * 1000))
}

function formatTime(unix: number | null): string | null {
  if (!unix) return null
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Douala",
  }).format(new Date(unix * 1000))
}

function statusLabel(status: string | null): string {
  if (status === "finished") return "Terminée"
  if (status === "in_progress") return "En cours"
  if (status === "registration") return "Inscriptions ouvertes"
  return "Résultats"
}

function profileUrl(username: string): string {
  return `https://www.chess.com/member/${encodeURIComponent(username)}`
}

async function readRound(url: string, depth = 0): Promise<{
  players: ApiPlayer[]
  games: ApiGame[]
}> {
  if (depth > 3) return { players: [], games: [] }
  const payload = (await getJson(url)) as ApiRound | null
  if (!payload) return { players: [], games: [] }

  const players = Array.isArray(payload.players) ? payload.players : []
  const games = Array.isArray(payload.games) ? payload.games : []
  const groups = Array.isArray(payload.groups) ? payload.groups : []

  for (const group of groups) {
    if (typeof group !== "string" || !group.startsWith("http")) continue
    const nested = await readRound(group, depth + 1)
    players.push(...nested.players)
    games.push(...nested.games)
  }

  return { players, games }
}

function normalizeSnapshot(
  arena: ProdigeArenaDay,
  tournament: ApiTournament,
  round: { players: ApiPlayer[]; games: ApiGame[] },
): StoredArena | null {
  if (!arena.chesscomId) return null

  const displayNames = new Map<string, string>()
  const games: StoredGame[] = []
  const seenGames = new Set<string>()

  for (const game of round.games) {
    const url = typeof game.url === "string" ? game.url : ""
    const whiteName = usernameOf(game.white?.username)
    const blackName = usernameOf(game.black?.username)
    if (!url || !whiteName || !blackName || seenGames.has(url)) continue
    seenGames.add(url)
    displayNames.set(whiteName.toLowerCase(), whiteName)
    displayNames.set(blackName.toLowerCase(), blackName)
    games.push({
      url,
      endTime: numberOrNull(game.end_time),
      white: {
        username: whiteName,
        rating: numberOrNull(game.white?.rating),
        result: typeof game.white?.result === "string" ? game.white.result : "",
      },
      black: {
        username: blackName,
        rating: numberOrNull(game.black?.rating),
        result: typeof game.black?.result === "string" ? game.black.result : "",
      },
    })
  }

  games.sort((a, b) => (a.endTime ?? 0) - (b.endTime ?? 0))

  const byUser = new Map<string, StoredPlayer>()
  for (const player of round.players) {
    const raw = usernameOf(player.username)
    if (!raw) continue
    const key = raw.toLowerCase()
    const username = displayNames.get(key) ?? raw
    const points = numberOrNull(player.points) ?? 0
    const place = numberOrNull(player.place_finish)
    const next: StoredPlayer = {
      username,
      points,
      place: place ?? Number.MAX_SAFE_INTEGER,
    }
    const prev = byUser.get(key)
    if (!prev || next.points > prev.points || next.place < prev.place) {
      byUser.set(key, next)
    }
  }

  const players = [...byUser.values()].sort((a, b) => {
    if (a.place !== b.place) return a.place - b.place
    if (a.points !== b.points) return b.points - a.points
    return a.username.localeCompare(b.username, "fr", { sensitivity: "base" })
  })

  if (players.length === 0) return null

  return {
    chesscomId: arena.chesscomId,
    day: arena.day,
    name:
      typeof tournament.name === "string" && tournament.name.trim()
        ? tournament.name.trim()
        : "Prodige League",
    url:
      typeof tournament.url === "string" && tournament.url.startsWith("http")
        ? tournament.url
        : chesscomArenaUrl(arena.chesscomId),
    status: typeof tournament.status === "string" ? tournament.status : null,
    startTime: numberOrNull(tournament.start_time),
    finishTime: numberOrNull(tournament.finish_time),
    players: players.map((player, index) => ({
      ...player,
      place:
        player.place === Number.MAX_SAFE_INTEGER ? index + 1 : player.place,
    })),
    games,
    syncedAt: new Date(),
  }
}

async function fetchSnapshot(arena: ProdigeArenaDay): Promise<StoredArena | null> {
  if (!arena.chesscomId) return null
  const tournament = (await getJson(
    `${API_BASE}/${encodeURIComponent(arena.chesscomId)}`,
  )) as ApiTournament | null
  if (!tournament || typeof tournament.code === "number") return null

  const roundUrls =
    Array.isArray(tournament.rounds) && tournament.rounds.length > 0
      ? tournament.rounds.filter((url) => typeof url === "string")
      : [`${API_BASE}/${encodeURIComponent(arena.chesscomId)}/1`]

  const players: ApiPlayer[] = []
  const games: ApiGame[] = []
  for (const url of roundUrls) {
    const round = await readRound(url)
    players.push(...round.players)
    games.push(...round.games)
  }

  return normalizeSnapshot(arena, tournament, { players, games })
}

function normalizeStored(doc: StoredArena | null): StoredArena | null {
  if (!doc || !Array.isArray(doc.players)) return null
  return {
    ...doc,
    games: Array.isArray(doc.games) ? doc.games : [],
    syncedAt: doc.syncedAt instanceof Date ? doc.syncedAt : new Date(0),
  }
}

async function readStored(chesscomId: string): Promise<StoredArena | null> {
  if (!isMongoConfigured()) return null
  const db = await getDb()
  if (!db) return null
  const doc = await db.collection(COLLECTION).findOne<StoredArena>({ chesscomId })
  return normalizeStored(doc)
}

/** One query for several arenas; parallel single reads each open a pooled connection. */
async function readStoredMany(
  chesscomIds: string[],
): Promise<Map<string, StoredArena>> {
  const found = new Map<string, StoredArena>()
  if (chesscomIds.length === 0 || !isMongoConfigured()) return found
  const db = await getDb()
  if (!db) return found
  const docs = await db
    .collection(COLLECTION)
    .find<StoredArena>({ chesscomId: { $in: chesscomIds } })
    .toArray()
  for (const doc of docs) {
    const stored = normalizeStored(doc)
    if (stored) found.set(stored.chesscomId, stored)
  }
  return found
}

async function saveStored(snapshot: StoredArena): Promise<void> {
  if (!isMongoConfigured()) return
  const db = await getDb()
  if (!db) return
  const { syncedAt, ...fields } = snapshot
  await db.collection(COLLECTION).updateOne(
    { chesscomId: snapshot.chesscomId },
    { $set: { ...fields, syncedAt } },
    { upsert: true },
  )
}

/** A finished arena with standings is final. Later visits read the database only. */
function isComplete(snapshot: StoredArena): boolean {
  return snapshot.status === "finished" && snapshot.players.length > 0
}

function arenaStatus(status: string | null): ProdigeArenaView["status"] {
  if (status === "finished" || status === "in_progress" || status === "registration") {
    return status
  }
  return "results"
}

function toView(
  arena: ProdigeArenaDay,
  snapshot: StoredArena,
  notice: string | null,
  error: string | null,
  noticeCode: ProdigeArenaView["noticeCode"] = null,
  errorCode: ProdigeArenaView["errorCode"] = null,
): ProdigeArenaView {
  const records = new Map<
    string,
    { wins: number; draws: number; losses: number }
  >()
  const bump = (username: string, result: string) => {
    const key = username.toLowerCase()
    const row = records.get(key) ?? { wins: 0, draws: 0, losses: 0 }
    const kind = outcome(result)
    if (kind === "win") row.wins += 1
    else if (kind === "draw") row.draws += 1
    else row.losses += 1
    records.set(key, row)
  }

  for (const game of snapshot.games) {
    bump(game.white.username, game.white.result)
    bump(game.black.username, game.black.result)
  }

  return {
    day: arena.day,
    date: arena.date,
    dateLabel: formatArenaDate(arena.date),
    name: snapshot.name,
    chesscomUrl: snapshot.url,
    status: arenaStatus(snapshot.status),
    startTime: snapshot.startTime,
    statusLabel: statusLabel(snapshot.status),
    whenLabel: formatWhen(snapshot.startTime),
    noticeCode,
    errorCode,
    notice,
    error,
    players: snapshot.players.map((player) => {
      const record = records.get(player.username.toLowerCase()) ?? {
        wins: 0,
        draws: 0,
        losses: 0,
      }
      return {
        place: player.place,
        username: player.username,
        points: player.points,
        wins: record.wins,
        draws: record.draws,
        losses: record.losses,
        profileUrl: profileUrl(player.username),
      }
    }),
    games: snapshot.games.map((game) => ({
      url: game.url,
      endTime: game.endTime,
      timeLabel: formatTime(game.endTime),
      white: game.white.username,
      whiteRating: game.white.rating,
      whiteResult: game.white.result,
      black: game.black.username,
      blackRating: game.black.rating,
      blackResult: game.black.result,
      score: gameScore(game.white.result, game.black.result),
    })),
  }
}

function emptyView(arena: ProdigeArenaDay, error: string): ProdigeArenaView {
  return {
    day: arena.day,
    date: arena.date,
    dateLabel: formatArenaDate(arena.date),
    name: "Prodige League",
    chesscomUrl: arena.chesscomId ? chesscomArenaUrl(arena.chesscomId) : "",
    status: "results",
    startTime: null,
    statusLabel: "Résultats",
    whenLabel: null,
    noticeCode: null,
    errorCode: "loadFailed",
    notice: null,
    error,
    players: [],
    games: [],
  }
}

/** Finished arenas never change, so their views are kept in memory after the first load. */
const completeViews = new Map<string, ProdigeArenaView>()

function completeView(
  arena: ProdigeArenaDay,
  snapshot: StoredArena,
): ProdigeArenaView {
  const view = toView(arena, snapshot, null, null)
  completeViews.set(snapshot.chesscomId, view)
  return view
}

/**
 * Load one arena's standings and games.
 * Finished arenas are served from memory or the database. Chess.com is called
 * only when nothing complete is stored yet, including while an arena is in progress.
 */
export async function loadProdigeArenaResults(
  dayRaw: string,
): Promise<ProdigeArenaView | null> {
  const day = Number(dayRaw)
  if (!Number.isInteger(day)) return null
  const arena = getProdigeArena(day)
  if (!arena?.chesscomId) return null

  const memo = completeViews.get(arena.chesscomId)
  if (memo) return memo

  const cached = await readStored(arena.chesscomId).catch(() => null)
  if (cached && isComplete(cached)) return completeView(arena, cached)

  try {
    const fresh = await fetchSnapshot(arena)
    if (fresh) {
      try {
        await saveStored(fresh)
      } catch {
        return toView(
          arena,
          fresh,
          "Résultats Chess.com affichés. L'enregistrement en base a échoué.",
          null,
          "saveFailed",
          null,
        )
      }
      if (isComplete(fresh)) return completeView(arena, fresh)
      return toView(arena, fresh, null, null)
    }
  } catch {
    // Fall through to the stored snapshot.
  }

  if (cached) {
    return toView(
      arena,
      cached,
      null,
      "Chess.com n'a pas répondu. Résultats enregistrés lors d'une visite précédente.",
      null,
      "stale",
    )
  }

  return emptyView(
    arena,
    "Les résultats n'ont pas pu être chargés depuis Chess.com.",
  )
}

export type ProdigeArenaWinner = {
  day: number
  username: string
  points: number
  profileUrl: string
}

export type ProdigeArenaLeaderDay = {
  day: number
  points: number
}

export type ProdigeArenaLeader = {
  rank: number
  username: string
  points: number
  profileUrl: string
  days: ProdigeArenaLeaderDay[]
}

const GENERAL_TOP = 16

/** Excluded from the overall top 16. Arena result pages stay unchanged. */
const BANNED_USERNAMES = new Set(["m_sergeaubry"])

/** Left the competition. Out of the qualified top 16 only. */
const WITHDREW_USERNAMES = new Set(["lapirodedoul", "flash_237", "tenkaichi2"])

export function isProdigeLeagueBanned(username: string): boolean {
  return BANNED_USERNAMES.has(username.toLowerCase())
}

export function isProdigeLeagueWithdrawn(username: string): boolean {
  return WITHDREW_USERNAMES.has(username.toLowerCase())
}

function isQualified(username: string): boolean {
  return !isProdigeLeagueBanned(username) && !isProdigeLeagueWithdrawn(username)
}

type ScheduledArena = ProdigeArenaDay & { chesscomId: string }

function isScheduled(arena: ProdigeArenaDay): arena is ScheduledArena {
  return arena.chesscomId !== null
}

export async function loadFinishedArenas(): Promise<ProdigeArenaView[]> {
  const arenas = PRODIGE_ARENAS.filter(isScheduled)
  const unseen = arenas.filter((arena) => !completeViews.has(arena.chesscomId))
  const stored = await readStoredMany(
    unseen.map((arena) => arena.chesscomId),
  ).catch(() => new Map<string, StoredArena>())
  for (const arena of unseen) {
    const snapshot = stored.get(arena.chesscomId)
    if (snapshot && isComplete(snapshot)) completeView(arena, snapshot)
  }

  const views = await Promise.all(
    arenas.map((arena) => loadProdigeArenaResults(String(arena.day))),
  )
  return views.filter(
    (view): view is ProdigeArenaView =>
      view !== null &&
      view.status === "finished" &&
      view.players.length > 0,
  )
}

type OverallRow = {
  username: string
  points: number
  profileUrl: string
  days: ProdigeArenaLeaderDay[]
}

function collectOverallRows(views: ProdigeArenaView[]): OverallRow[] {
  const byUser = new Map<string, OverallRow & { sourceDay: number }>()

  for (const view of views) {
    for (const player of view.players) {
      const key = player.username.toLowerCase()
      const row = byUser.get(key) ?? {
        username: player.username,
        points: 0,
        profileUrl: player.profileUrl,
        sourceDay: view.day,
        days: [],
      }
      row.points += player.points
      row.days.push({ day: view.day, points: player.points })
      if (view.day >= row.sourceDay) {
        row.username = player.username
        row.profileUrl = player.profileUrl
        row.sourceDay = view.day
      }
      byUser.set(key, row)
    }
  }

  const rows: OverallRow[] = [...byUser.values()].map((row) => ({
    username: row.username,
    points: row.points,
    profileUrl: row.profileUrl,
    days: row.days,
  }))

  return rows.sort((a, b) => {
      if (a.points !== b.points) return b.points - a.points
      if (a.days.length !== b.days.length) return b.days.length - a.days.length
      return a.username.localeCompare(b.username, "fr", { sensitivity: "base" })
    })
}

function toLeader(row: OverallRow, rank: number): ProdigeArenaLeader {
  return {
    rank,
    username: row.username,
    points: row.points,
    profileUrl: row.profileUrl,
    days: [...row.days].sort((a, b) => a.day - b.day),
  }
}

function withRanks(rows: OverallRow[]): ProdigeArenaLeader[] {
  let rank = 0
  let previousPoints: number | null = null
  return rows.map((row, index) => {
    if (previousPoints !== row.points) {
      rank = index + 1
      previousPoints = row.points
    }
    return toLeader(row, rank)
  })
}

/** First-place player of each finished arena, the qualified top 16, and players set aside. */
export async function loadProdigeArenaDigest(): Promise<{
  winners: ProdigeArenaWinner[]
  leaders: ProdigeArenaLeader[]
  withdrew: ProdigeArenaLeader[]
  banned: ProdigeArenaLeader[]
}> {
  const views = await loadFinishedArenas()
  const winners: ProdigeArenaWinner[] = views.map((view) => {
    const first =
      view.players.find((player) => player.place === 1) ?? view.players[0]
    return {
      day: view.day,
      username: first.username,
      points: first.points,
      profileUrl: first.profileUrl,
    }
  })

  const sorted = collectOverallRows(views)
  const eligible = sorted.filter((row) => isQualified(row.username))
  const leaders = withRanks(eligible.slice(0, GENERAL_TOP))
  const withdrew = withRanks(
    sorted.filter((row) => isProdigeLeagueWithdrawn(row.username)),
  )
  const banned = withRanks(
    sorted.filter((row) => isProdigeLeagueBanned(row.username)),
  )

  return { winners, leaders, withdrew, banned }
}

export type ProdigePlayerGameResult = "win" | "draw" | "loss" | "unknown"

export type ProdigePlayerGameView = {
  url: string
  timeLabel: string | null
  color: "white" | "black"
  opponent: string
  opponentRating: number | null
  rating: number | null
  score: string
  result: ProdigePlayerGameResult
}

export type ProdigePlayerArenaStat = {
  day: number
  date: string | null
  name: string
  place: number | null
  points: number
  wins: number
  draws: number
  losses: number
  games: ProdigePlayerGameView[]
}

export type ProdigePlayerProfile = {
  username: string
  chesscomUrl: string
  banned: boolean
  withdrew: boolean
  rank: number | null
  points: number
  wins: number
  draws: number
  losses: number
  gamesPlayed: number
  arenas: ProdigePlayerArenaStat[]
}

function resultForScore(
  score: string,
  color: "white" | "black",
): ProdigePlayerGameResult {
  const normalized = score.replace(/-/g, "–")
  if (normalized === "½–½") return "draw"
  if (normalized === "1–0") return color === "white" ? "win" : "loss"
  if (normalized === "0–1") return color === "black" ? "win" : "loss"
  return "unknown"
}

function nameInView(view: ProdigeArenaView, key: string): string | null {
  const standing = view.players.find(
    (player) => player.username.toLowerCase() === key,
  )
  if (standing) return standing.username
  for (const game of view.games) {
    if (game.white.toLowerCase() === key) return game.white
    if (game.black.toLowerCase() === key) return game.black
  }
  return null
}

function gamesForPlayer(
  view: ProdigeArenaView,
  key: string,
): ProdigePlayerGameView[] {
  const games: ProdigePlayerGameView[] = []
  for (const game of view.games) {
    const white = game.white.toLowerCase() === key
    const black = game.black.toLowerCase() === key
    if (!white && !black) continue
    const color = white ? "white" : "black"
    games.push({
      url: game.url,
      timeLabel: game.timeLabel,
      color,
      opponent: white ? game.black : game.white,
      opponentRating: white ? game.blackRating : game.whiteRating,
      rating: white ? game.whiteRating : game.blackRating,
      score: game.score,
      result: resultForScore(game.score, color),
    })
  }
  return games
}

/** Arena record for one player: season rank, per-arena scores, and every game. */
export async function loadProdigePlayerProfile(
  usernameRaw: string,
): Promise<ProdigePlayerProfile | null> {
  const key = usernameRaw.trim().toLowerCase()
  if (!key) return null

  const views = [...(await loadFinishedArenas())].sort((a, b) => a.day - b.day)
  const arenas: ProdigePlayerArenaStat[] = []
  let username: string | null = null

  for (const view of views) {
    const foundName = nameInView(view, key)
    if (!foundName) continue
    username = foundName
    const standing = view.players.find(
      (player) => player.username.toLowerCase() === key,
    )
    const games = gamesForPlayer(view, key)

    arenas.push({
      day: view.day,
      date: view.date,
      name: view.name,
      place: standing?.place ?? null,
      points: standing?.points ?? 0,
      wins: standing?.wins ?? games.filter((game) => game.result === "win").length,
      draws:
        standing?.draws ?? games.filter((game) => game.result === "draw").length,
      losses:
        standing?.losses ??
        games.filter((game) => game.result === "loss").length,
      games,
    })
  }

  if (!username || arenas.length === 0) return null

  const sorted = collectOverallRows(views)
  const row = sorted.find((entry) => entry.username.toLowerCase() === key)
  const banned = isProdigeLeagueBanned(username)
  const withdrew = isProdigeLeagueWithdrawn(username)
  const ranked =
    banned || withdrew
      ? null
      : withRanks(sorted.filter((entry) => isQualified(entry.username))).find(
          (entry) => entry.username.toLowerCase() === key,
        )

  return {
    username: row?.username ?? username,
    chesscomUrl: profileUrl(row?.username ?? username),
    banned,
    withdrew,
    rank: ranked?.rank ?? null,
    points: row?.points ?? arenas.reduce((sum, arena) => sum + arena.points, 0),
    wins: arenas.reduce((sum, arena) => sum + arena.wins, 0),
    draws: arenas.reduce((sum, arena) => sum + arena.draws, 0),
    losses: arenas.reduce((sum, arena) => sum + arena.losses, 0),
    gamesPlayed: arenas.reduce((sum, arena) => sum + arena.games.length, 0),
    arenas,
  }
}
