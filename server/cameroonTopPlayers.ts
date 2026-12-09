import { createServerFn } from "@tanstack/react-start"
import {
  getCameroonTopPlayers,
  type CameroonTopPlayersData,
} from "@/lib/cameroonTopPlayers"
import { getFideCameroonTopPlayers } from "@/lib/fideTopPlayers"
import { getLichessCameroonTopPlayers } from "@/lib/lichessTopPlayers"

function emptyChesscom(): CameroonTopPlayersData {
  return { blitz: [], rapid: [], fetchedAt: new Date().toISOString() }
}

export const loadCameroonTopPlayers = createServerFn({ method: "GET" }).handler(
  async () => {
    // Warm the slower lists without holding up the first paint.
    void getLichessCameroonTopPlayers().catch(() => {})
    void getFideCameroonTopPlayers().catch(() => {})
    return {
      chesscom: await getCameroonTopPlayers().catch(() => emptyChesscom()),
    }
  },
)

export const loadLichessCameroonTopPlayers = createServerFn({ method: "GET" }).handler(
  () => getLichessCameroonTopPlayers(),
)

export const loadFideCameroonTopPlayers = createServerFn({ method: "GET" }).handler(
  () => getFideCameroonTopPlayers(),
)
