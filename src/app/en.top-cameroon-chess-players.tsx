import { createFileRoute } from "@tanstack/react-router"
import { loadCameroonTopPlayers } from "@/server/cameroonTopPlayers"
import {
  readTopPlayersSearch,
  TopPlayersPage,
  topPlayersHead,
} from "./top-cameroon-chess-players"

export const Route = createFileRoute("/en/top-cameroon-chess-players")({
  head: () => topPlayersHead("en"),
  validateSearch: (search: Record<string, unknown>) => readTopPlayersSearch(search),
  loader: ({ location }) =>
    loadCameroonTopPlayers({
      data: readTopPlayersSearch(location.search as Record<string, unknown>).source ?? "chesscom",
    }),
  component: TopPlayersPage,
})
