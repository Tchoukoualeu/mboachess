import { createServerFn } from "@tanstack/react-start"
import {
  getCameroonTopPlayers,
  type CameroonTopPlayersData,
} from "@/lib/cameroonTopPlayers"
import {
  getFideCameroonTopPlayers,
  type FideTopPlayersData,
} from "@/lib/fideTopPlayers"
import {
  getLichessCameroonTopPlayers,
  type LichessTopPlayersData,
} from "@/lib/lichessTopPlayers"

function emptyChesscom(): CameroonTopPlayersData {
  return { blitz: [], rapid: [], fetchedAt: new Date().toISOString() }
}

function emptyLichess(): LichessTopPlayersData {
  return { blitz: [], rapid: [], fetchedAt: new Date().toISOString() }
}

function emptyFide(): FideTopPlayersData {
  return {
    standard: [],
    rapid: [],
    blitz: [],
    date: null,
    fetchedAt: new Date().toISOString(),
  }
}

export const loadCameroonTopPlayers = createServerFn({ method: "GET" })
  .validator((source: string) =>
    source === "lichess" || source === "fide" ? source : "chesscom",
  )
  .handler(async ({ data: source }) => {
    if (source === "fide") {
      const [chesscom, fide] = await Promise.all([
        getCameroonTopPlayers().catch(() => emptyChesscom()),
        getFideCameroonTopPlayers().catch(() => emptyFide()),
      ])
      void getLichessCameroonTopPlayers().catch(() => {})
      return { chesscom, fide, lichess: null as LichessTopPlayersData | null }
    }
    if (source === "lichess") {
      const [chesscom, lichess] = await Promise.all([
        getCameroonTopPlayers().catch(() => emptyChesscom()),
        getLichessCameroonTopPlayers().catch(() => emptyLichess()),
      ])
      void getFideCameroonTopPlayers().catch(() => {})
      return { chesscom, fide: null as FideTopPlayersData | null, lichess }
    }
    void getLichessCameroonTopPlayers().catch(() => {})
    void getFideCameroonTopPlayers().catch(() => {})
    return {
      chesscom: await getCameroonTopPlayers().catch(() => emptyChesscom()),
      fide: null as FideTopPlayersData | null,
      lichess: null as LichessTopPlayersData | null,
    }
  })

export const loadLichessCameroonTopPlayers = createServerFn({ method: "GET" }).handler(
  () => getLichessCameroonTopPlayers(),
)

export const loadFideCameroonTopPlayers = createServerFn({ method: "GET" }).handler(
  () => getFideCameroonTopPlayers(),
)
