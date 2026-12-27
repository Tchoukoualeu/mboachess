import { createFileRoute } from "@tanstack/react-router"
import { loadProdigeFinals } from "@/server/prodigeFinals"
import { ProdigeFinalsPage, finalsHead } from "./prodige-league_.finals"

export const Route = createFileRoute("/en/prodige-league_/finals")({
  head: () => finalsHead("en"),
  loader: () => loadProdigeFinals(),
  component: ProdigeFinalsPage,
})
