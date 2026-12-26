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
  games: number
  left: ProdigePlayoffSeed
  right: ProdigePlayoffSeed
  /** When set, only these Chess.com games count, in this order. */
  gameUrls?: readonly string[]
}

export const PRODIGE_PLAYOFF_MATCHES: readonly ProdigePlayoffMatchSeed[] = [
  {
    id: 1,
    games: PRODIGE_PLAYOFF_GAMES,
    left: { username: "julien_youmbi", displayName: "Julien_Youmbi", rating: 1224 },
    right: { username: "has_vegas", displayName: "HAS_VEGAS", rating: 2115 },
  },
  {
    id: 2,
    games: PRODIGE_PLAYOFF_GAMES,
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
    games: PRODIGE_PLAYOFF_GAMES,
    left: { username: "wettwaters", displayName: "wettwaters", rating: 2008 },
    right: { username: "tearofchess", displayName: "tearofchess", rating: 1525 },
  },
  {
    id: 4,
    games: PRODIGE_PLAYOFF_GAMES,
    left: {
      username: "black_tekson",
      displayName: "Black_Tekson",
      rating: 2359,
    },
    right: { username: "tearofchess", displayName: "tearofchess", rating: 1525 },
    gameUrls: [
      "https://www.chess.com/game/live/190909331180",
      "https://www.chess.com/game/live/190910158710",
      "https://www.chess.com/game/live/190910754932",
    ],
  },
]

export const PRODIGE_PLAYOFF_FOURTH_PLACE_MATCH_ID = 4
export const PRODIGE_QUALIFIED_COUNT = 4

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

export type ProdigePlayoffOfficialGame = {
  url: string
  endTime: number
  timeControl: string
  white: { username: string; rating: number; result: string }
  black: { username: string; rating: number; result: string }
}

/** Fourth-place playoff games between Black_Tekson and tearofchess. */
export const PRODIGE_PLAYOFF_EXTRA_GAMES: readonly ProdigePlayoffOfficialGame[] = [
  {
    url: "https://www.chess.com/game/live/190909331180",
    endTime: 1798321522,
    timeControl: "900",
    white: { username: "tearofchess", rating: 1538, result: "checkmated" },
    black: { username: "Black_Tekson", rating: 2365, result: "win" },
  },
  {
    url: "https://www.chess.com/game/live/190910158710",
    endTime: 1798322000,
    timeControl: "900",
    white: { username: "Black_Tekson", rating: 2365, result: "win" },
    black: { username: "tearofchess", rating: 1538, result: "resigned" },
  },
  {
    url: "https://www.chess.com/game/live/190910754932",
    endTime: 1798322907,
    timeControl: "900",
    white: { username: "tearofchess", rating: 1538, result: "resigned" },
    black: { username: "Black_Tekson", rating: 2365, result: "win" },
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
  gamesPerMatch: number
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
  return [
    ...new Set(
      PRODIGE_PLAYOFF_MATCHES.flatMap((match) => [
        match.left.username,
        match.right.username,
      ]),
    ),
  ]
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
