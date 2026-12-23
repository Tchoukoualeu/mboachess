import { createFileRoute } from "@tanstack/react-router"
import { loadProdigePlayoffs } from "@/server/prodigePlayoffs"
import { ProdigePlayoffsPage, playoffsHead } from "./prodige-league_.playoffs"

export const Route = createFileRoute("/en/prodige-league_/playoffs")({
  head: () => playoffsHead("en"),
  loader: () => loadProdigePlayoffs(),
  component: ProdigePlayoffsPage,
})
