import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router"
import { CameroonTopPlayersList } from "@/components/CameroonTopPlayersList"
import { PageShell } from "@/components/PageShell"
import { getDictionary, useDictionary, useRouteLoaderData, type Locale } from "@/lib/i18n"
import { pageHead, webPageJsonLd } from "@/lib/seo"
import { loadCameroonTopPlayers } from "@/server/cameroonTopPlayers"

export type TopPlayersSource = "chesscom" | "lichess" | "fide"
export type TopPlayersMode = "blitz" | "rapid" | "standard"

export type TopPlayersSearch = {
  source?: TopPlayersSource
  mode?: TopPlayersMode
}

const SOURCES = new Set<TopPlayersSource>(["chesscom", "lichess", "fide"])
const MODES = new Set<TopPlayersMode>(["blitz", "rapid", "standard"])

export function readTopPlayersSearch(search: Record<string, unknown>): TopPlayersSearch {
  const result: TopPlayersSearch = {}
  if (typeof search.source === "string" && SOURCES.has(search.source as TopPlayersSource)) {
    result.source = search.source as TopPlayersSource
  }
  if (typeof search.mode === "string" && MODES.has(search.mode as TopPlayersMode)) {
    result.mode = search.mode as TopPlayersMode
  }
  return result
}

export function defaultTopPlayersMode(source: TopPlayersSource): TopPlayersMode {
  return source === "fide" ? "standard" : "blitz"
}

export function resolveTopPlayersMode(
  source: TopPlayersSource,
  mode: TopPlayersMode | undefined,
): TopPlayersMode {
  const fallback = defaultTopPlayersMode(source)
  if (!mode) return fallback
  if (source === "fide") return mode
  return mode === "standard" ? fallback : mode
}

function toTopPlayersSearch(source: TopPlayersSource, mode: TopPlayersMode): TopPlayersSearch {
  const search: TopPlayersSearch = {}
  if (source !== "chesscom") search.source = source
  if (mode !== defaultTopPlayersMode(source)) search.mode = mode
  return search
}

export function topPlayersHead(locale: Locale) {
  const copy = getDictionary(locale).topPlayers
  return pageHead({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: "/top-cameroon-chess-players",
    locale,
    jsonLd: webPageJsonLd({
      title: copy.metaTitle,
      description: copy.metaDescription,
      path: "/top-cameroon-chess-players",
      locale,
    }),
  })
}

export const Route = createFileRoute("/top-cameroon-chess-players")({
  head: () => topPlayersHead("fr"),
  validateSearch: (search: Record<string, unknown>) => readTopPlayersSearch(search),
  loader: ({ location }) =>
    loadCameroonTopPlayers({
      data: readTopPlayersSearch(location.search as Record<string, unknown>).source ?? "chesscom",
    }),
  component: TopPlayersPage,
})

export function TopPlayersPage() {
  const copy = useDictionary().topPlayers
  const data = useRouteLoaderData<Awaited<ReturnType<typeof loadCameroonTopPlayers>>>()
  const search = readTopPlayersSearch(useSearch({ strict: false }) as Record<string, unknown>)
  const navigate = useNavigate()
  const source = search.source ?? "chesscom"
  const mode = resolveTopPlayersMode(source, search.mode)

  function updateSearch(nextSource: TopPlayersSource, nextMode: TopPlayersMode) {
    void navigate({
      to: ".",
      search: toTopPlayersSearch(nextSource, nextMode),
      replace: true,
      resetScroll: false,
    })
  }

  return (
    <PageShell>
      <header className="mb-6 sm:mb-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
          {copy.lede}
        </p>
      </header>

      <CameroonTopPlayersList
        chesscom={data.chesscom}
        fide={data.fide}
        lichess={data.lichess}
        source={source}
        mode={mode}
        onSource={(next) => updateSearch(next, defaultTopPlayersMode(next))}
        onMode={(next) => updateSearch(source, next)}
      />
    </PageShell>
  )
}
