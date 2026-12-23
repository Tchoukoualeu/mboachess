import { useEffect, useId, useMemo, useRef, useState } from "react"
import { analyticsEvent, track } from "@/lib/analytics"
import {
  isClosedChesscomAccount,
  type PlayerLookupResult,
} from "@/lib/chesscom"
import {
  fill,
  intlLocale,
  useDictionary,
  useLocale,
  type Dictionary,
  type Locale,
} from "@/lib/i18n"

/** Convert ISO country code to flag emoji (e.g., "CM" -> "🇨🇲"). */
function countryCodeToFlag(code: string): string {
  return code
    .toUpperCase()
    .split("")
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
    .join("")
}

/** Map common country codes to full country names. */
const COUNTRY_NAMES: Record<string, string> = {
  CM: "Cameroon",
  US: "United States",
  GB: "United Kingdom",
  FR: "France",
  DE: "Germany",
  ES: "Spain",
  IT: "Italy",
  CA: "Canada",
  AU: "Australia",
  BR: "Brazil",
  AR: "Argentina",
  MX: "Mexico",
  IN: "India",
  CN: "China",
  JP: "Japan",
  KR: "South Korea",
  RU: "Russia",
  UA: "Ukraine",
  PL: "Poland",
  NL: "Netherlands",
  BE: "Belgium",
  CH: "Switzerland",
  AT: "Austria",
  SE: "Sweden",
  NO: "Norway",
  DK: "Denmark",
  FI: "Finland",
  PT: "Portugal",
  GR: "Greece",
  TR: "Turkey",
  ZA: "South Africa",
  EG: "Egypt",
  NG: "Nigeria",
  KE: "Kenya",
  GH: "Ghana",
  MA: "Morocco",
  TN: "Tunisia",
  DZ: "Algeria",
  SN: "Senegal",
  CI: "Ivory Coast",
  UG: "Uganda",
  TZ: "Tanzania",
  ET: "Ethiopia",
  ZW: "Zimbabwe",
  BW: "Botswana",
  RW: "Rwanda",
  CD: "DR Congo",
  CG: "Congo",
  GA: "Gabon",
  ML: "Mali",
  BF: "Burkina Faso",
  NE: "Niger",
  TD: "Chad",
  CF: "Central African Republic",
  GQ: "Equatorial Guinea",
}

function getCountryName(
  code: string | null,
  locale: Locale,
  unknown: string,
): string {
  if (!code) return unknown
  const upper = code.toUpperCase()
  try {
    const name = new Intl.DisplayNames([intlLocale(locale)], {
      type: "region",
    }).of(upper)
    if (name && name.toUpperCase() !== upper) return name
  } catch {
    // Fall back to the English names below.
  }
  return COUNTRY_NAMES[upper] || upper
}

function formatLastSeen(unix: number | null, copy: Dictionary["ratings"]): string {
  if (unix == null) return "—"
  const s = Date.now() / 1000 - unix
  if (s < 60) return copy.justNow
  if (s < 3600) return fill(copy.minutesAgo, { count: Math.floor(s / 60) })
  if (s < 86400) return fill(copy.hoursAgo, { count: Math.floor(s / 3600) })
  return fill(copy.daysAgo, { count: Math.floor(s / 86400) })
}

function closedAccountLabel(
  accountStatus: string | null,
  copy: Dictionary["ratings"],
): string {
  if (accountStatus === "closed:fair_play_violations") return copy.closedFairPlay
  return copy.closed
}

function formatRating(
  value: number | null,
  error: string | undefined,
  unrated: string,
): string | number {
  if (error && /not found/i.test(error)) return "—"
  if (value != null) return value
  if (error) return "—"
  return unrated
}

type SortKey = "username" | "blitz" | "rapid" | "lastOnline"

type SortDir = "asc" | "desc"

const COLUMNS: { key: SortKey; numeric?: boolean }[] = [
  { key: "username" },
  { key: "blitz", numeric: true },
  { key: "rapid", numeric: true },
  { key: "lastOnline", numeric: true },
]

function columnLabel(key: SortKey, dict: Dictionary): string {
  if (key === "username") return dict.ratings.player
  if (key === "blitz") return dict.common.blitz
  if (key === "rapid") return dict.common.rapid
  return dict.ratings.lastSeen
}

/** Rows shown before the "Show all" toggle. */
const INITIAL_VISIBLE = 25

/** Sits just under the sticky site header (h-16). */
const STICKY_HEAD_CLASS = "sticky top-16 z-10"

function compareNullableNumber(
  a: number | null,
  b: number | null,
  dir: SortDir,
): number {
  const aMissing = a == null
  const bMissing = b == null
  if (aMissing && bMissing) return 0
  if (aMissing) return 1
  if (bMissing) return -1
  return dir === "asc" ? a - b : b - a
}

function compareRows(
  a: PlayerLookupResult,
  b: PlayerLookupResult,
  key: SortKey,
  dir: SortDir,
): number {
  let result = 0

  switch (key) {
    case "username":
      result = a.username.localeCompare(b.username, undefined, {
        sensitivity: "base",
      })
      if (dir === "desc") result = -result
      break
    case "blitz":
      result = compareNullableNumber(a.blitz, b.blitz, dir)
      break
    case "rapid":
      result = compareNullableNumber(a.rapid, b.rapid, dir)
      break
    case "lastOnline":
      result = compareNullableNumber(a.lastOnline, b.lastOnline, dir)
      break
  }

  if (result !== 0) return result
  return a.username.localeCompare(b.username, undefined, {
    sensitivity: "base",
  })
}

function defaultDir(key: SortKey): SortDir {
  return key === "username" ? "asc" : "desc"
}

function profileUrl(username: string): string {
  return `https://www.chess.com/member/${encodeURIComponent(username)}`
}

function PlayerAvatar({ row }: { row: PlayerLookupResult }) {
  const copy = useDictionary().ratings
  return (
    <span className="relative h-8 w-8 shrink-0">
      <span className="flex h-full w-full overflow-hidden rounded-full border border-border bg-brand-muted">
        {row.avatarUrl ? (
          <img
            src={row.avatarUrl}
            alt=""
            width={32}
            height={32}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-brand">
            {row.username.slice(0, 1).toUpperCase()}
          </span>
        )}
      </span>
      {row.online ? (
        <span
          role="img"
          aria-label={copy.online}
          title={copy.online}
          className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full bg-brand ring-2 ring-surface"
        />
      ) : null}
    </span>
  )
}

/** Username, closed-account badge, and flag for players outside Cameroon. */
function PlayerIdentity({ row }: { row: PlayerLookupResult }) {
  const dict = useDictionary()
  const locale = useLocale()
  const closed = isClosedChesscomAccount(row.accountStatus)
  const foreign =
    row.countryCode != null && row.countryCode.toUpperCase() !== "CM"

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
      <a
        href={profileUrl(row.username)}
        target="_blank"
        rel="noreferrer"
        className="truncate font-mono text-sm text-foreground hover:text-brand hover:underline hover:decoration-brand/40 hover:underline-offset-2"
      >
        {row.username}
      </a>
      {foreign && row.countryCode ? (
        <span
          role="img"
          aria-label={getCountryName(row.countryCode, locale, dict.ratings.unknownCountry)}
          title={getCountryName(row.countryCode, locale, dict.ratings.unknownCountry)}
          className="text-base leading-none"
        >
          {countryCodeToFlag(row.countryCode)}
        </span>
      ) : null}
      {closed ? (
        <span
          title={
            row.accountStatus === "closed:fair_play_violations"
              ? dict.ratings.closedFairPlayTitle
              : dict.ratings.closedTitle
          }
          className="rounded-md bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-700 dark:bg-red-950/50 dark:text-red-400"
        >
          {closedAccountLabel(row.accountStatus, dict.ratings)}
        </span>
      ) : null}
    </span>
  )
}

type RankedRow = { row: PlayerLookupResult; rank: number }

function rankRows(
  rows: PlayerLookupResult[],
  sortKey: SortKey,
  sortDir: SortDir,
): RankedRow[] {
  return [...rows]
    .sort((a, b) => compareRows(a, b, sortKey, sortDir))
    .map((row, index) => ({ row, rank: index + 1 }))
}

function filterRanked(ranked: RankedRow[], needle: string): RankedRow[] {
  if (!needle) return ranked
  return ranked.filter(({ row }) => row.username.toLowerCase().includes(needle))
}

function RankedPlayers({
  visible,
  sortKey,
  sortDir,
  onToggleSort,
}: {
  visible: RankedRow[]
  sortKey: SortKey
  sortDir: SortDir
  onToggleSort: (key: SortKey) => void
}) {
  const dict = useDictionary()

  return (
    <>
      <ol className="divide-y divide-border/70 rounded-xl border border-border bg-surface shadow-sm md:hidden">
        {visible.map(({ row, rank }) => (
          <li
            key={row.username}
            className={`flex items-center gap-3 px-3 py-3 ${
              isClosedChesscomAccount(row.accountStatus)
                ? "bg-red-50/80 dark:bg-red-950/20"
                : ""
            }`}
          >
            <span className="w-6 shrink-0 text-right text-xs font-semibold tabular-nums text-ink-muted">
              {rank}
            </span>
            <PlayerAvatar row={row} />
            <span className="min-w-0 flex-1">
              <PlayerIdentity row={row} />
              <span className="mt-0.5 block text-xs text-ink-muted">
                {formatLastSeen(row.lastOnline, dict.ratings)}
              </span>
            </span>
            <span className="shrink-0 text-right text-xs tabular-nums">
              <span className="block">
                <span className="text-ink-muted">{dict.common.blitz} </span>
                <span className="font-semibold">
                  {formatRating(row.blitz, row.error, dict.common.unrated)}
                </span>
              </span>
              <span className="block">
                <span className="text-ink-muted">{dict.common.rapid} </span>
                <span className="font-semibold">
                  {formatRating(row.rapid, row.error, dict.common.unrated)}
                </span>
              </span>
            </span>
          </li>
        ))}
      </ol>

      <table className="hidden w-full rounded-xl border border-separate border-spacing-0 border-border bg-surface text-left text-sm shadow-sm md:table">
        <thead>
          <tr>
            <th
              scope="col"
              className={`${STICKY_HEAD_CLASS} w-14 rounded-tl-xl border-b border-border bg-surface px-4 py-3 text-right font-medium text-ink-muted`}
            >
              #
            </th>
            {COLUMNS.map((col, index) => {
              const active = sortKey === col.key
              const last = index === COLUMNS.length - 1
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={
                    active
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className={`${STICKY_HEAD_CLASS} border-b border-border bg-surface px-4 py-3 font-medium ${
                    col.numeric ? "text-right" : ""
                  } ${last ? "rounded-tr-xl" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleSort(col.key)}
                    className={`inline-flex items-center gap-1 rounded-md transition hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      active ? "text-brand" : ""
                    }`}
                  >
                    {columnLabel(col.key, dict)}
                    <span
                      aria-hidden
                      className={active ? "" : "text-ink-muted opacity-40"}
                    >
                      {active ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
                    </span>
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map(({ row, rank }) => (
            <tr
              key={row.username}
              className={`transition hover:bg-brand-muted/30 [&:not(:last-child)>td]:border-b [&>td]:border-border/70 ${
                isClosedChesscomAccount(row.accountStatus)
                  ? "bg-red-50/80 dark:bg-red-950/20"
                  : ""
              }`}
            >
              <td className="px-4 py-2.5 text-right text-xs font-semibold tabular-nums text-ink-muted">
                {rank}
              </td>
              <td className="px-4 py-2.5">
                <span className="flex items-center gap-3">
                  <PlayerAvatar row={row} />
                  <PlayerIdentity row={row} />
                </span>
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums">
                {formatRating(row.blitz, row.error, dict.common.unrated)}
              </td>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                {formatRating(row.rapid, row.error, dict.common.unrated)}
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums text-ink-muted">
                {formatLastSeen(row.lastOnline, dict.ratings)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

type Props = {
  rows: PlayerLookupResult[]
}

export function RatingsTable({ rows }: Props) {
  const dict = useDictionary()
  const searchId = useId()
  const sortId = useId()
  const [sortKey, setSortKey] = useState<SortKey>("rapid")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const [query, setQuery] = useState("")
  const [showAll, setShowAll] = useState(false)
  const lastSearch = useRef("")

  const activeRows = useMemo(
    () => rows.filter((row) => !isClosedChesscomAccount(row.accountStatus)),
    [rows],
  )
  const bannedRows = useMemo(
    () => rows.filter((row) => isClosedChesscomAccount(row.accountStatus)),
    [rows],
  )

  const ranked = useMemo(
    () => rankRows(activeRows, sortKey, sortDir),
    [activeRows, sortKey, sortDir],
  )
  const bannedRanked = useMemo(
    () => rankRows(bannedRows, sortKey, sortDir),
    [bannedRows, sortKey, sortDir],
  )

  const needle = query.trim().toLowerCase()
  const matches = filterRanked(ranked, needle)
  const bannedMatches = filterRanked(bannedRanked, needle)
  const matchCount = matches.length + bannedMatches.length

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) return
    const timer = window.setTimeout(() => {
      if (lastSearch.current === term) return
      lastSearch.current = term
      track(analyticsEvent.playerSearched, {
        query: term.slice(0, 40),
        match_count: matchCount,
      })
    }, 800)
    return () => window.clearTimeout(timer)
  }, [query, matchCount])
  const truncated = !needle && !showAll && matches.length > INITIAL_VISIBLE
  const visible = truncated ? matches.slice(0, INITIAL_VISIBLE) : matches

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
      return
    }
    setSortKey(key)
    setSortDir(defaultDir(key))
  }

  function selectSort(key: SortKey) {
    setSortKey(key)
    setSortDir(defaultDir(key))
  }

  const showBanned = bannedRows.length > 0 && (!needle || bannedMatches.length > 0)
  const activeErrorRows = activeRows.filter((row) => row.error)
  const bannedErrorRows = bannedRows.filter((row) => row.error)

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor={searchId} className="sr-only">
          {dict.ratings.searchLabel}
        </label>
        <input
          id={searchId}
          type="search"
          placeholder={dict.ratings.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm shadow-sm placeholder:text-ink-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25 sm:max-w-xs"
        />
        <div className="flex items-center gap-2 md:hidden">
          <label htmlFor={sortId} className="shrink-0 text-sm text-ink-muted">
            {dict.ratings.sortBy}
          </label>
          <select
            id={sortId}
            value={sortKey}
            onChange={(e) => selectSort(e.target.value as SortKey)}
            className="h-10 flex-1 rounded-lg border border-border bg-surface px-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
          >
            {COLUMNS.map((col) => (
              <option key={col.key} value={col.key}>
                {col.key === "username" ? dict.ratings.name : columnLabel(col.key, dict)}
              </option>
            ))}
          </select>
        </div>
        <p className="text-sm text-ink-muted sm:ml-auto" aria-live="polite">
          {needle
            ? fill(dict.ratings.matches, {
                matches: matchCount,
                total: rows.length,
              })
            : fill(dict.ratings.showing, {
                visible: visible.length,
                total: activeRows.length,
              })}
        </p>
      </div>

      {visible.length === 0 && needle ? (
        <div className="rounded-xl border border-dashed border-border bg-surface px-4 py-8 text-center text-sm text-ink-muted">
          {bannedMatches.length > 0 ? (
            fill(dict.ratings.noActiveMatch, { query: query.trim() })
          ) : (
            <>
              {fill(dict.ratings.noMatch, { query: query.trim() })}{" "}
              <a href="#submit" className="font-medium text-brand hover:underline">
                {dict.ratings.addThem}
              </a>
            </>
          )}
        </div>
      ) : visible.length > 0 ? (
        <RankedPlayers
          visible={visible}
          sortKey={sortKey}
          sortDir={sortDir}
          onToggleSort={toggleSort}
        />
      ) : null}

      {!needle && matches.length > INITIAL_VISIBLE ? (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-brand shadow-sm transition hover:border-brand/40 hover:bg-brand-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {showAll
              ? fill(dict.ratings.showTop, { count: INITIAL_VISIBLE })
              : fill(dict.ratings.showAll, { count: activeRows.length })}
          </button>
        </div>
      ) : null}

      {activeErrorRows.length > 0 ? (
        <p className="mt-3 text-xs text-wood">
          {dict.ratings.missingRatings}{" "}
          {activeErrorRows
            .map((r) => `${r.username} (${r.error})`)
            .join("; ")}
        </p>
      ) : null}

      {showBanned ? (
        <div id="banned" className="mt-10">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold tracking-tight sm:text-xl">
              {dict.ratings.bannedTitle}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">{dict.ratings.bannedLede}</p>
            <p className="mt-1 text-sm text-ink-muted">
              {fill(
                bannedMatches.length === 1
                  ? dict.ratings.bannedShowing
                  : dict.ratings.bannedShowingMany,
                { count: bannedMatches.length },
              )}
            </p>
          </div>
          <RankedPlayers
            visible={bannedMatches}
            sortKey={sortKey}
            sortDir={sortDir}
            onToggleSort={toggleSort}
          />
          {bannedErrorRows.length > 0 ? (
            <p className="mt-3 text-xs text-wood">
              {dict.ratings.missingRatings}{" "}
              {bannedErrorRows
                .map((r) => `${r.username} (${r.error})`)
                .join("; ")}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
