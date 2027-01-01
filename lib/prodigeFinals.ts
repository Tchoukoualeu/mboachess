/** Échecs d'Or: the four qualified players, six matches. */

export const PRODIGE_FINALS_RAPID_GAMES = 3
export const PRODIGE_FINALS_BLITZ_GAMES = 1
export const PRODIGE_FINALS_GAMES =
  PRODIGE_FINALS_RAPID_GAMES + PRODIGE_FINALS_BLITZ_GAMES
export const PRODIGE_FINALS_RAPID_MINUTES = 10
export const PRODIGE_FINALS_BLITZ_MINUTES = 5
export const PRODIGE_FINALS_GAMES_PER_PLAYER = 12
export const PRODIGE_FINALS_TOTAL_GAMES = 24
/** The Échecs d'Or is finished. Only played games are shown. */
export const PRODIGE_FINALS_OVER = true
export const PRODIGE_FINALS_WINNERS = 3
/** Games count from 27 December 2026, 00:00 in Cameroon. */
export const PRODIGE_FINALS_START_UNIX = Math.floor(
  Date.parse("2026-12-27T00:00:00+01:00") / 1000,
)

export type ProdigeFinalsSeed = {
  username: string
  displayName: string
  rating: number
}

export type ProdigeFinalsMatchSeed = {
  id: number
  left: ProdigeFinalsSeed
  right: ProdigeFinalsSeed
  /**
   * Chess.com games for this match, in order:
   * one 5-minute blitz game, then three 10-minute rapid games.
   * Add each link after the game has been played.
   */
  gameUrls: readonly string[]
}

export const PRODIGE_FINALS_PLAYERS: readonly ProdigeFinalsSeed[] = [
  { username: "black_tekson", displayName: "Black_Tekson", rating: 2365 },
  { username: "has_vegas", displayName: "HAS_VEGAS", rating: 2115 },
  { username: "nmsisriser1570", displayName: "Nmsisriser1570", rating: 2275 },
  { username: "wettwaters", displayName: "wettwaters", rating: 2015 },
]

export const PRODIGE_FINALS_MATCHES: readonly ProdigeFinalsMatchSeed[] = [
  {
    id: 1,
    left: PRODIGE_FINALS_PLAYERS[0],
    right: PRODIGE_FINALS_PLAYERS[1],
    gameUrls: [
      "https://www.chess.com/game/live/191112249514",
      "https://www.chess.com/game/live/191327790036",
    ],
  },
  {
    id: 2,
    left: PRODIGE_FINALS_PLAYERS[2],
    right: PRODIGE_FINALS_PLAYERS[3],
    gameUrls: [
      "https://www.chess.com/game/live/191109126892",
      "https://www.chess.com/game/live/191328050674",
    ],
  },
  {
    id: 3,
    left: PRODIGE_FINALS_PLAYERS[0],
    right: PRODIGE_FINALS_PLAYERS[2],
    gameUrls: [
      "https://www.chess.com/game/live/191113547962",
      "https://www.chess.com/game/live/191449298224",
    ],
  },
  {
    id: 4,
    left: PRODIGE_FINALS_PLAYERS[1],
    right: PRODIGE_FINALS_PLAYERS[3],
    gameUrls: [
      "https://www.chess.com/game/live/191110507912",
      "https://www.chess.com/game/live/191446122776",
    ],
  },
  {
    id: 5,
    left: PRODIGE_FINALS_PLAYERS[0],
    right: PRODIGE_FINALS_PLAYERS[3],
    gameUrls: [
      "https://www.chess.com/game/live/191114537154",
      "https://www.chess.com/game/live/191330218854",
    ],
  },
  {
    id: 6,
    left: PRODIGE_FINALS_PLAYERS[1],
    right: PRODIGE_FINALS_PLAYERS[2],
    gameUrls: [
      "https://www.chess.com/game/live/191114393136",
      "https://www.chess.com/game/live/191331234820",
      "https://www.chess.com/game/live/191452021894",
    ],
  },
]

export type ProdigeFinalsGameKind = "rapid" | "blitz"
export type ProdigeFinalsGameResult = "win" | "draw" | "loss"
export type ProdigeFinalsMatchStatus =
  | "upcoming"
  | "in_progress"
  | "finished"
  | "tied"
export type ProdigeFinalsNoticeCode = "saveFailed" | "stale" | "loadFailed"

export type ProdigeFinalsPlayerView = {
  username: string
  rating: number | null
  avatarUrl: string | null
  profileUrl: string
  points: number
}

export type ProdigeFinalsGameView = {
  number: number
  kind: ProdigeFinalsGameKind
  minutes: number
  url: string | null
  endTime: number | null
  white: string
  black: string
  whiteRating: number | null
  blackRating: number | null
  score: string
  leftPoints: number
  rightPoints: number
  leftTotal: number
  rightTotal: number
}

export type ProdigeFinalsMatchView = {
  id: number
  gamesPerMatch: number
  status: ProdigeFinalsMatchStatus
  left: ProdigeFinalsPlayerView
  right: ProdigeFinalsPlayerView
  games: ProdigeFinalsGameView[]
  winner: string | null
}

export type ProdigeFinalsStandingView = {
  rank: number
  username: string
  rating: number | null
  avatarUrl: string | null
  points: number
  played: number
  wins: number
  draws: number
  losses: number
}

export type ProdigeFinalsPage = {
  rapidGames: number
  blitzGames: number
  rapidMinutes: number
  blitzMinutes: number
  gamesPerMatch: number
  gamesPerPlayer: number
  totalGames: number
  noticeCode: ProdigeFinalsNoticeCode | null
  players: ProdigeFinalsPlayerView[]
  matches: ProdigeFinalsMatchView[]
  standings: ProdigeFinalsStandingView[]
}

export type ProdigeFinalsPlayerGame = {
  number: number
  kind: ProdigeFinalsGameKind
  minutes: number
  url: string | null
  endTime: number | null
  color: "white" | "black" | null
  rating: number | null
  opponent: string
  opponentRating: number | null
  score: string
  result: ProdigeFinalsGameResult | null
}

export type ProdigeFinalsPlayerMatch = {
  matchId: number
  opponent: string
  opponentRating: number | null
  points: number
  opponentPoints: number
  wins: number
  draws: number
  losses: number
  won: boolean
  games: ProdigeFinalsPlayerGame[]
}

export function finalsGameKind(gameNumber: number): ProdigeFinalsGameKind {
  return gameNumber === 1 ? "blitz" : "rapid"
}

export function finalsGameMinutes(gameNumber: number): number {
  return finalsGameKind(gameNumber) === "blitz"
    ? PRODIGE_FINALS_BLITZ_MINUTES
    : PRODIGE_FINALS_RAPID_MINUTES
}

/** Chess.com stores the base clock in seconds, sometimes with increment or delay. */
export function finalsMinutesFromTimeControl(
  timeControl: string | null | undefined,
): number | null {
  if (!timeControl) return null
  const base = timeControl.split("|")[0]?.split("+")[0]
  const seconds = Number(base)
  if (!Number.isFinite(seconds) || seconds <= 0) return null
  return Math.round(seconds / 60)
}

export function finalsKindFromMinutes(minutes: number): ProdigeFinalsGameKind {
  return minutes < 10 ? "blitz" : "rapid"
}

export function finalsUsernames(): string[] {
  return PRODIGE_FINALS_PLAYERS.map((player) => player.username)
}

export function finalsDisplayName(username: string): string {
  const key = username.trim().toLowerCase()
  return (
    PRODIGE_FINALS_PLAYERS.find((player) => player.username === key)
      ?.displayName ?? username
  )
}

export function listedFinalsGameUrls(): string[] {
  return PRODIGE_FINALS_MATCHES.flatMap((match) => [...match.gameUrls])
}

export function normalizeChesscomGameUrl(url: string): string | null {
  const match = url
    .trim()
    .match(/chess\.com\/(?:game\/(?:live|daily)|live\/game)\/(\d+)/i)
  if (!match) return null
  return `https://www.chess.com/game/live/${match[1]}`
}

export function formatFinalsPoints(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(1)
}
