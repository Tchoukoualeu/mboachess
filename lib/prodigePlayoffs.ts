/** Second phase of Prodige League 2026: six paid players, three matches. */

export const PRODIGE_PLAYOFF_GAMES = 3
export const PRODIGE_PLAYOFF_MINUTES = 15
/** Games count from 23 December 2026, 00:00 in Cameroon. */
export const PRODIGE_PLAYOFF_START_UNIX = Math.floor(
  Date.parse("2026-12-23T00:00:00+01:00") / 1000,
)

export type ProdigePlayoffSeed = {
  username: string
  displayName: string
  rating: number
}

export type ProdigePlayoffMatchSeed = {
  id: number
  left: ProdigePlayoffSeed
  right: ProdigePlayoffSeed
}

export const PRODIGE_PLAYOFF_MATCHES: readonly ProdigePlayoffMatchSeed[] = [
  {
    id: 1,
    left: { username: "julien_youmbi", displayName: "Julien_Youmbi", rating: 1224 },
    right: { username: "has_vegas", displayName: "HAS_VEGAS", rating: 2115 },
  },
  {
    id: 2,
    left: {
      username: "nmsisriser1570",
      displayName: "Nmsisriser1570",
      rating: 2271,
    },
    right: {
      username: "black_tekson",
      displayName: "Black_Tekson",
      rating: 2359,
    },
  },
  {
    id: 3,
    left: { username: "wettwaters", displayName: "wettwaters", rating: 2008 },
    right: { username: "tearofchess", displayName: "tearofchess", rating: 1525 },
  },
]

export type ProdigePlayoffForfeit = {
  matchId: number
  gameNumber: number
  winner: string
}

/** Official results that were not played on Chess.com. */
export const PRODIGE_PLAYOFF_FORFEITS: readonly ProdigePlayoffForfeit[] = [
  {
    matchId: 2,
    gameNumber: 1,
    winner: "nmsisriser1570",
  },
]

export type ProdigePlayoffGameResult = "win" | "draw" | "loss"

export type ProdigePlayoffPlayerView = {
  username: string
  rating: number | null
  avatarUrl: string | null
  profileUrl: string
  points: number
}

export type ProdigePlayoffGameView = {
  number: number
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
  forfeit: boolean
}

export type ProdigePlayoffMatchStatus = "upcoming" | "in_progress" | "finished" | "tied"

export type ProdigePlayoffMatchView = {
  id: number
  status: ProdigePlayoffMatchStatus
  left: ProdigePlayoffPlayerView
  right: ProdigePlayoffPlayerView
  games: ProdigePlayoffGameView[]
  winner: string | null
}

export type ProdigePlayoffStandingView = {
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

export type ProdigePlayoffNoticeCode = "saveFailed" | "stale" | "loadFailed"

export type ProdigePlayoffPage = {
  startUnix: number
  gamesPerMatch: number
  minutes: number
  noticeCode: ProdigePlayoffNoticeCode | null
  matches: ProdigePlayoffMatchView[]
  standings: ProdigePlayoffStandingView[]
}

export type ProdigePlayoffPlayerGame = {
  number: number
  url: string | null
  endTime: number | null
  color: "white" | "black" | null
  rating: number | null
  opponent: string
  opponentRating: number | null
  score: string
  result: ProdigePlayoffGameResult
  forfeit: boolean
}

export type ProdigePlayoffPlayerMatch = {
  matchId: number
  opponent: string
  opponentRating: number | null
  points: number
  opponentPoints: number
  wins: number
  draws: number
  losses: number
  won: boolean
  games: ProdigePlayoffPlayerGame[]
}

export function playoffUsernames(): string[] {
  return PRODIGE_PLAYOFF_MATCHES.flatMap((match) => [
    match.left.username,
    match.right.username,
  ])
}

export function playoffDisplayName(username: string): string {
  const key = username.trim().toLowerCase()
  for (const match of PRODIGE_PLAYOFF_MATCHES) {
    if (match.left.username === key) return match.left.displayName
    if (match.right.username === key) return match.right.displayName
  }
  return username
}

export function formatPlayoffPoints(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(1)
}
