import { createFileRoute } from "@tanstack/react-router"
import { CrownIcon } from "@/components/CrownIcon"
import { LocaleLink } from "@/components/LocaleLink"
import { PageShell } from "@/components/PageShell"
import {
  fill,
  formatClock,
  getDictionary,
  useDictionary,
  useLocale,
  useRouteLoaderData,
  type Locale,
} from "@/lib/i18n"
import {
  formatFinalsPoints,
  PRODIGE_FINALS_WINNERS,
  type ProdigeFinalsMatchView,
  type ProdigeFinalsPage,
  type ProdigeFinalsPlayerView,
  type ProdigeFinalsStandingView,
} from "@/lib/prodigeFinals"
import { pageHead } from "@/lib/seo"
import { loadProdigeFinals } from "@/server/prodigeFinals"

const PATH = "/prodige-league/finals"

export function finalsHead(locale: Locale) {
  const copy = getDictionary(locale).prodigeFinals
  return pageHead({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: PATH,
    locale,
  })
}

export const Route = createFileRoute("/prodige-league_/finals")({
  head: () => finalsHead("fr"),
  loader: () => loadProdigeFinals(),
  component: ProdigeFinalsPage,
})

function PlayerMark({
  player,
  size = 48,
}: {
  player: ProdigeFinalsPlayerView
  size?: number
}) {
  return (
    <div
      className="shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted"
      style={{ width: size, height: size }}
    >
      {player.avatarUrl ? (
        <img
          src={player.avatarUrl}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-ink-muted">
          {player.username.slice(0, 1).toUpperCase()}
        </span>
      )}
    </div>
  )
}

const PODIUM_STYLE = {
  1: {
    order: "order-2",
    avatar: 80,
    block: "h-28 sm:h-36",
    metal:
      "bg-[linear-gradient(180deg,#f3d98a_0%,#d4af37_42%,#b8860b_100%)] text-[#3d2e0a]",
    ring: "border-[#d4af37]",
  },
  2: {
    order: "order-1",
    avatar: 64,
    block: "h-20 sm:h-28",
    metal:
      "bg-[linear-gradient(180deg,#eceff2_0%,#c5c9ce_45%,#9aa1a8_100%)] text-[#2a2e32]",
    ring: "border-[#c5c9ce]",
  },
  3: {
    order: "order-3",
    avatar: 64,
    block: "h-16 sm:h-20",
    metal:
      "bg-[linear-gradient(180deg,#e0a36a_0%,#c4844a_45%,#8d5a2b_100%)] text-[#3a2210]",
    ring: "border-[#c4844a]",
  },
} as const

function PodiumPlace({ row }: { row: ProdigeFinalsStandingView }) {
  const copy = useDictionary().prodigeFinals
  const rank = row.rank === 1 || row.rank === 2 || row.rank === 3 ? row.rank : 3
  const style = PODIUM_STYLE[rank]
  const place =
    rank === 1 ? copy.first : rank === 2 ? copy.second : copy.third
  return (
    <li className={`flex min-w-0 flex-col items-center ${style.order}`}>
      <LocaleLink
        to="/prodige-league/player/$username"
        params={{ username: row.username }}
        className="flex w-full flex-col items-center text-center transition hover:opacity-90"
      >
        {rank === 1 ? (
          <CrownIcon className="mb-1 h-6 w-6 text-[#d4af37] sm:h-7 sm:w-7" />
        ) : (
          <span className="mb-1 h-6 sm:h-7" aria-hidden />
        )}
        <div
          className={`overflow-hidden rounded-full border-2 bg-surface-muted ${style.ring}`}
          style={{ width: style.avatar, height: style.avatar }}
        >
          {row.avatarUrl ? (
            <img
              src={row.avatarUrl}
              alt=""
              width={style.avatar}
              height={style.avatar}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-lg font-semibold text-ink-muted">
              {row.username.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-wood">
          {place}
        </p>
        <p className="mt-0.5 w-full truncate px-1 font-medium text-foreground">
          {row.username}
        </p>
        <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
          {formatFinalsPoints(row.points)} {copy.points}
        </p>
      </LocaleLink>
      <div
        className={`mt-3 flex w-full items-start justify-center rounded-t-lg pt-3 font-display text-2xl font-semibold shadow-sm sm:text-3xl ${style.block} ${style.metal}`}
        aria-hidden
      >
        {rank}
      </div>
    </li>
  )
}

function PlayerSide({
  player,
  align,
  winner,
}: {
  player: ProdigeFinalsPlayerView
  align: "left" | "right"
  winner: boolean
}) {
  const copy = useDictionary().prodigeFinals
  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-3 ${
        align === "right" ? "flex-row-reverse text-right" : ""
      }`}
    >
      <PlayerMark player={player} />
      <div className="min-w-0">
        <LocaleLink
          to="/prodige-league/player/$username"
          params={{ username: player.username }}
          className="block truncate font-medium text-foreground hover:text-brand hover:underline"
        >
          {player.username}
        </LocaleLink>
        <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
          {player.rating != null
            ? fill(copy.elo, { rating: player.rating })
            : copy.unrated}
        </p>
        {winner ? (
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-wood">
            {copy.winner}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function MatchCard({ match }: { match: ProdigeFinalsMatchView }) {
  const copy = useDictionary().prodigeFinals
  const locale = useLocale()
  const status = copy.status[match.status]
  const leftWon =
    match.winner != null &&
    match.winner.toLowerCase() === match.left.username.toLowerCase()
  const rightWon =
    match.winner != null &&
    match.winner.toLowerCase() === match.right.username.toLowerCase()

  return (
    <article className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          {fill(copy.match, { number: match.id })}
        </h2>
        <p className="text-xs font-semibold uppercase tracking-wide text-wood">
          {status}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <PlayerSide player={match.left} align="left" winner={leftWon} />
        <div className="shrink-0 text-center">
          <p className="font-display text-2xl font-semibold tabular-nums tracking-tight">
            {formatFinalsPoints(match.left.points)}
            <span className="mx-1 text-ink-muted">–</span>
            {formatFinalsPoints(match.right.points)}
          </p>
          <p className="text-[11px] uppercase tracking-wide text-ink-muted">
            {copy.points}
          </p>
        </div>
        <PlayerSide player={match.right} align="right" winner={rightWon} />
      </div>

      {match.games.length > 0 ? (
        <ol className="mt-4 divide-y divide-border border-y border-border">
          {match.games.map((game) => {
            const kindLabel =
              game.kind === "rapid"
                ? fill(copy.rapidGame, { minutes: game.minutes })
                : fill(copy.blitzGame, { minutes: game.minutes })
            const when = formatClock(game.endTime, locale)
            return (
              <li
                key={game.url ?? `game-${match.id}-${game.number}`}
                className="py-2.5"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-6">
                    <span className="font-medium text-foreground">
                      {fill(copy.game, { number: game.number })}
                    </span>
                    <span className="mx-2 text-ink-muted">·</span>
                    <span className="text-ink-muted">{kindLabel}</span>
                    <span className="mx-2 text-ink-muted">·</span>
                    <span className="font-medium">{game.white}</span>
                    {game.whiteRating != null ? (
                      <span className="text-ink-muted"> ({game.whiteRating})</span>
                    ) : null}
                    <span className="mx-2 font-semibold tabular-nums">
                      {game.score}
                    </span>
                    <span className="font-medium">{game.black}</span>
                    {game.blackRating != null ? (
                      <span className="text-ink-muted"> ({game.blackRating})</span>
                    ) : null}
                    {when ? (
                      <span className="ml-2 text-ink-muted">{when}</span>
                    ) : null}
                  </p>
                  {game.url ? (
                    <a
                      href={game.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-sm font-medium text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
                    >
                      {copy.viewGame}
                    </a>
                  ) : null}
                </div>
                <p className="mt-1 text-xs tabular-nums text-ink-muted">
                  {fill(copy.afterGame, {
                    number: game.number,
                    left: match.left.username,
                    leftPoints: formatFinalsPoints(game.leftTotal),
                    right: match.right.username,
                    rightPoints: formatFinalsPoints(game.rightTotal),
                  })}
                </p>
              </li>
            )
          })}
        </ol>
      ) : null}
    </article>
  )
}

export function ProdigeFinalsPage() {
  const copy = useDictionary().prodigeFinals
  const board = useRouteLoaderData<ProdigeFinalsPage>()
  const notice = board.noticeCode ? copy[board.noticeCode] : null
  const gamesPlayed = board.matches.reduce(
    (total, match) => total + match.games.length,
    0,
  )

  return (
    <PageShell>
      <header className="mb-8">
        <p className="mb-4">
          <LocaleLink
            to="/prodige-league"
            activeOptions={{ exact: true }}
            className="text-sm text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
          >
            {copy.back}
          </LocaleLink>
        </p>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-wood">
          {copy.kicker}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground">
          {copy.lede}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-muted">
          {fill(copy.rules, {
            rapidGames: board.rapidGames,
            rapidMinutes: board.rapidMinutes,
            blitzGames: board.blitzGames,
            blitzMinutes: board.blitzMinutes,
          })}
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
          {fill(copy.update, { games: gamesPlayed })}
        </p>
      </header>

      {notice ? (
        <p className="mb-6 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground">
          {notice}
        </p>
      ) : null}

      <section aria-labelledby="winners-heading" className="mb-10">
        <h2
          id="winners-heading"
          className="font-display text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {copy.winners}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
          {copy.winnersLede}
        </p>
        <ol className="mx-auto mt-6 grid max-w-xl grid-cols-3 items-end gap-2 sm:gap-4">
          {board.standings.slice(0, PRODIGE_FINALS_WINNERS).map((row) => (
            <PodiumPlace key={row.username} row={row} />
          ))}
        </ol>
      </section>

      <section aria-labelledby="qualified-heading" className="mb-10">
        <h2
          id="qualified-heading"
          className="font-display text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {copy.qualified}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {board.players.map((player) => (
            <li key={player.username}>
              <LocaleLink
                to="/prodige-league/player/$username"
                params={{ username: player.username }}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-3 transition hover:border-wood"
              >
                <PlayerMark player={player} size={40} />
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {player.username}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
                    {player.rating != null
                      ? fill(copy.elo, { rating: player.rating })
                      : copy.unrated}
                  </p>
                </div>
              </LocaleLink>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="standings-heading" className="mb-10">
        <h2
          id="standings-heading"
          className="font-display text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {copy.standings}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
          {copy.standingsLede}
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-ink-muted">
              <tr>
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">{copy.player}</th>
                <th className="px-3 py-2 text-right font-medium">{copy.points}</th>
                <th className="px-3 py-2 text-right font-medium">{copy.played}</th>
                <th className="px-3 py-2 text-right font-medium">{copy.wins}</th>
                <th className="px-3 py-2 text-right font-medium">{copy.draws}</th>
                <th className="px-3 py-2 text-right font-medium">{copy.losses}</th>
              </tr>
            </thead>
            <tbody>
              {board.standings.map((row) => (
                <tr key={row.username} className="border-t border-border">
                  <td className="px-3 py-2.5 font-mono tabular-nums text-ink-muted">
                    {row.rank}
                  </td>
                  <td className="px-3 py-2.5">
                    <LocaleLink
                      to="/prodige-league/player/$username"
                      params={{ username: row.username }}
                      className="font-medium text-foreground hover:text-brand hover:underline"
                    >
                      {row.username}
                    </LocaleLink>
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                    {formatFinalsPoints(row.points)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-ink-muted">
                    {row.played}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-ink-muted">
                    {row.wins}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-ink-muted">
                    {row.draws}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-ink-muted">
                    {row.losses}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-muted">{copy.legend}</p>
      </section>

      <section aria-labelledby="matches-heading" className="space-y-4">
        <h2
          id="matches-heading"
          className="font-display text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {copy.matches}
        </h2>
        {board.matches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </section>
    </PageShell>
  )
}
