import { useEffect, useState } from "react"
import { analyticsEvent, track } from "@/lib/analytics"
import type { CameroonTopPlayer } from "@/lib/cameroonTopPlayers"
import type { FidePlayer, FideTopPlayersData } from "@/lib/fideTopPlayers"
import { fill, intlLocale, useDictionary, useLocale } from "@/lib/i18n"
import type { LichessTopPlayer, LichessTopPlayersData } from "@/lib/lichessTopPlayers"
import {
  loadFideCameroonTopPlayers,
  loadLichessCameroonTopPlayers,
} from "@/server/cameroonTopPlayers"

const PAGE_SIZE = 20

type SourceId = "chesscom" | "lichess" | "fide"
type ModeId = "blitz" | "rapid" | "standard"

type Row = {
  key: string
  rank: number
  name: string
  href: string
  rating: number
  avatarUrl: string | null
  title: string | null
  detail: string | null
}

type Props = {
  chesscom: { blitz: CameroonTopPlayer[]; rapid: CameroonTopPlayer[] }
  fide: FideTopPlayersData | null
  lichess: LichessTopPlayersData | null
  source: SourceId
  mode: ModeId
  onSource: (source: SourceId) => void
  onMode: (mode: ModeId) => void
}

type LoadStatus = "loading" | "ready" | "error"

const SOURCE_MODES: Record<SourceId, readonly ModeId[]> = {
  chesscom: ["blitz", "rapid"],
  lichess: ["blitz", "rapid"],
  fide: ["standard", "rapid", "blitz"],
}

function gamesLabel(
  count: number,
  copy: { game: string; games: string },
): string {
  return fill(count === 1 ? copy.game : copy.games, { count })
}

function signed(change: number): string {
  if (change > 0) return `+${change}`
  return String(change)
}

function fideMonthSuffix(date: string | null, locale: ReturnType<typeof useLocale>): string {
  if (!date || !/^\d{4}-\d{2}$/.test(date)) return ""
  const [year, month] = date.split("-").map(Number)
  const label = new Intl.DateTimeFormat(intlLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)))
  return ` · ${label}`
}

function PlayerRow({ row }: { row: Row }) {
  const copy = useDictionary().topPlayers

  return (
    <li className="border-b border-border last:border-b-0">
      <a
        href={row.href}
        target="_blank"
        rel="noreferrer"
        className="group flex items-center gap-3 px-3 py-3 transition hover:bg-brand-muted/40 sm:gap-4 sm:px-4"
      >
        <span className="w-8 shrink-0 text-center font-mono text-sm tabular-nums text-ink-muted sm:w-10">
          {row.rank}
        </span>
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted">
          {row.avatarUrl ? (
            <img
              src={row.avatarUrl}
              alt=""
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-xl leading-none"
              aria-label={copy.cameroon}
              title={copy.cameroon}
            >
              🇨🇲
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-foreground group-hover:text-brand group-hover:underline">
            {row.title ? (
              <span className="mr-1.5 inline-block rounded bg-brand-muted px-1.5 py-0.5 align-middle font-mono text-[10px] font-semibold tracking-wide text-brand">
                {row.title}
              </span>
            ) : null}
            {row.name}
          </p>
          {row.detail ? (
            <p className="mt-0.5 truncate text-xs text-ink-muted">{row.detail}</p>
          ) : null}
        </div>
        <span className="shrink-0 font-mono text-base font-semibold tabular-nums text-foreground sm:text-lg">
          {row.rating}
        </span>
      </a>
    </li>
  )
}

export function CameroonTopPlayersList({
  chesscom,
  fide: initialFide,
  lichess: initialLichess,
  source,
  mode,
  onSource,
  onMode,
}: Props) {
  const copy = useDictionary().topPlayers
  const common = useDictionary().common
  const locale = useLocale()
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [lichess, setLichess] = useState<LichessTopPlayersData | null>(initialLichess)
  const [fide, setFide] = useState<FideTopPlayersData | null>(initialFide)
  const [lichessStatus, setLichessStatus] = useState<LoadStatus>(
    initialLichess ? "ready" : "loading",
  )
  const [fideStatus, setFideStatus] = useState<LoadStatus>(initialFide ? "ready" : "loading")

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [source, mode])

  useEffect(() => {
    let cancelled = false
    if (!initialLichess) {
      loadLichessCameroonTopPlayers()
        .then((data) => {
          if (cancelled) return
          setLichess(data)
          setLichessStatus("ready")
        })
        .catch(() => {
          if (!cancelled) setLichessStatus("error")
        })
    }
    if (!initialFide) {
      loadFideCameroonTopPlayers()
        .then((data) => {
          if (cancelled) return
          setFide(data)
          setFideStatus("ready")
        })
        .catch(() => {
          if (!cancelled) setFideStatus("error")
        })
    }
    return () => {
      cancelled = true
    }
  }, [initialFide, initialLichess])

  const modeLabels: Record<ModeId, string> = {
    blitz: common.blitz,
    rapid: common.rapid,
    standard: copy.standard,
  }

  function chessRows(players: CameroonTopPlayer[]): Row[] {
    return players.map((player) => ({
      key: player.username,
      rank: player.rank,
      name: player.username,
      href: `https://www.chess.com/member/${encodeURIComponent(player.username)}`,
      rating: player.rating,
      avatarUrl: player.avatarUrl,
      title: null,
      detail: [
        fill(copy.record, {
          wins: player.winCount,
          losses: player.lossCount,
          draws: player.drawCount,
        }),
        player.gameCount > 0 ? gamesLabel(player.gameCount, copy) : null,
      ]
        .filter(Boolean)
        .join(" · "),
    }))
  }

  function lichessRows(players: LichessTopPlayer[]): Row[] {
    return players.map((player) => ({
      key: player.username,
      rank: player.rank,
      name: player.username,
      href: `https://lichess.org/@/${encodeURIComponent(player.username)}`,
      rating: player.rating,
      avatarUrl: null,
      title: player.title,
      detail: gamesLabel(player.gameCount, copy),
    }))
  }

  function fideRows(players: FidePlayer[]): Row[] {
    return players.map((player) => {
      const parts = [
        player.worldRank != null
          ? fill(copy.worldRank, { rank: player.worldRank })
          : null,
        player.change !== 0 ? fill(copy.ratingChange, { change: signed(player.change) }) : null,
        player.birthday ? fill(copy.born, { year: player.birthday }) : null,
        player.gameCount > 0 ? gamesLabel(player.gameCount, copy) : null,
      ].filter((part): part is string => part != null)
      return {
        key: player.fideId,
        rank: player.rank,
        name: player.name,
        href: `https://ratings.fide.com/profile/${encodeURIComponent(player.fideId)}`,
        rating: player.rating,
        avatarUrl: null,
        title: player.title,
        detail: parts.length > 0 ? parts.join(" · ") : null,
      }
    })
  }

  const players =
    source === "chesscom"
      ? chessRows(mode === "rapid" ? chesscom.rapid : chesscom.blitz)
      : source === "lichess"
        ? lichessRows(mode === "rapid" ? (lichess?.rapid ?? []) : (lichess?.blitz ?? []))
        : fideRows(
            mode === "rapid"
              ? (fide?.rapid ?? [])
              : mode === "blitz"
                ? (fide?.blitz ?? [])
                : (fide?.standard ?? []),
          )

  const visible = players.slice(0, visibleCount)
  const remaining = Math.max(0, players.length - visibleCount)
  const nextBatch = Math.min(PAGE_SIZE, remaining)
  const note =
    source === "lichess"
      ? copy.noteLichess
      : source === "fide"
        ? fill(copy.noteFide, { month: fideMonthSuffix(fide?.date ?? null, locale) })
        : copy.noteChesscom

  function selectSource(next: SourceId) {
    if (next !== source) {
      track(analyticsEvent.topPlayersFiltered, { source: next, mode })
    }
    onSource(next)
  }

  function selectMode(next: ModeId) {
    if (next !== mode) {
      track(analyticsEvent.topPlayersFiltered, { source, mode: next })
    }
    onMode(next)
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={copy.sources}
        className="mb-3 flex gap-1 rounded-lg border border-border bg-surface-muted/60 p-1"
      >
        {(
          [
            { id: "chesscom" as const, label: copy.chesscom },
            { id: "lichess" as const, label: copy.lichess },
            { id: "fide" as const, label: copy.fide },
          ] as const
        ).map((tab) => {
          const selected = source === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => selectSource(tab.id)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
                selected
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-ink-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div
        role="tablist"
        aria-label={copy.tablist}
        className="mb-3 flex gap-1 rounded-lg border border-border bg-surface-muted/60 p-1"
      >
        {SOURCE_MODES[source].map((id) => {
          const selected = mode === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => selectMode(id)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
                selected
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-ink-muted hover:text-foreground"
              }`}
            >
              {modeLabels[id]}
            </button>
          )
        })}
      </div>

      <p className="mb-4 text-sm leading-6 text-ink-muted">{note}</p>

      {(source === "lichess" && lichessStatus === "loading") ||
      (source === "fide" && fideStatus === "loading") ? (
        <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-10 text-center text-sm text-ink-muted">
          {common.loading}
        </p>
      ) : players.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-10 text-center text-sm text-ink-muted">
          {copy.empty}
        </p>
      ) : (
        <>
          <div className="mb-2 flex items-end justify-between gap-2 px-1 text-sm text-ink-muted">
            <p>
              {fill(copy.showing, { visible: visible.length, total: players.length })}
            </p>
            <p>{fill(copy.rating, { mode: modeLabels[mode] })}</p>
          </div>

          <ol className="overflow-hidden rounded-xl border border-border bg-surface">
            {visible.map((row) => (
              <PlayerRow key={`${source}-${mode}-${row.key}`} row={row} />
            ))}
          </ol>

          {remaining > 0 ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(players.length, count + PAGE_SIZE),
                  )
                }
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-brand/40 hover:bg-brand-muted/50"
              >
                {fill(copy.loadMore, { count: nextBatch })}
              </button>
            </div>
          ) : (
            <p className="mt-4 text-center text-sm text-ink-muted">
              {fill(copy.full, { count: players.length })}
            </p>
          )}
        </>
      )}
    </div>
  )
}
