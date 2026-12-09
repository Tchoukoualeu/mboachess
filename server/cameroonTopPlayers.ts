import { createServerFn } from "@tanstack/react-start"
import {
  getCameroonTopPlayers,
  type CameroonTopPlayersData,
} from "@/lib/cameroonTopPlayers"
import { getFideCameroonTopPlayers, type FideTopPlayersData } from "@/lib/fideTopPlayers"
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

export const loadCameroonTopPlayers = createServerFn({ method: "GET" }).handler(
  async () => {
    const [chesscom, lichess, fide] = await Promise.all([
      getCameroonTopPlayers().catch(() => emptyChesscom()),
      getLichessCameroonTopPlayers().catch(() => emptyLichess()),
      getFideCameroonTopPlayers().catch(() => emptyFide()),
    ])
    return { chesscom, lichess, fide }
  },
)
