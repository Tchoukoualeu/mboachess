import { createFileRoute } from "@tanstack/react-router"
import { CrownIcon } from "@/components/CrownIcon"
import { EloGainChart, formatEloGain } from "@/components/EloGainChart"
import { LocaleLink } from "@/components/LocaleLink"
import { PageShell } from "@/components/PageShell"
import {
  fill,
  getDictionary,
  intlLocale,
  useDictionary,
  useLocale,
  useRouteLoaderData,
  type Locale,
} from "@/lib/i18n"
import { MONTH_RECAP_WINNERS, type MonthClimber } from "@/lib/eloGains"
import { pageHead, webPageJsonLd } from "@/lib/seo"
import { loadEloGains, type EloGainsPageData } from "@/server/eloGains"

export function eloGainsHead(locale: Locale) {
  const copy = getDictionary(locale).eloGains
  return pageHead({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: "/elo-gains",
    locale,
    jsonLd: webPageJsonLd({
      title: copy.metaTitle,
      description: copy.metaDescription,
      path: "/elo-gains",
      locale,
    }),
  })
}

function readMonth(search: Record<string, unknown>): { month?: string } {
  if (typeof search.month === "string" && /^\d{4}-\d{2}$/.test(search.month)) {
    return { month: search.month }
  }
  return {}
}

export const Route = createFileRoute("/elo-gains")({
  head: () => eloGainsHead("fr"),
  validateSearch: readMonth,
  loaderDeps: ({ search }) => ({ month: search.month }),
  loader: ({ deps }) => loadEloGains({ data: deps.month ?? "" }),
  component: EloGainsPage,
})

function formatMonth(month: string, locale: Locale): string {
  const [year, monthIndex] = month.split("-").map(Number)
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex - 1, 1)))
}

export function EloGainsPage() {
  const dict = useDictionary()
  const copy = dict.eloGains
  const locale = useLocale()
  const data = useRouteLoaderData<EloGainsPageData>()

  return (
    <PageShell wide>
      <header className="mb-6 sm:mb-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">{copy.lede}</p>
      </header>

      {data.month == null ? (
        <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-10 text-center text-sm text-ink-muted">
          {copy.waiting}
        </p>
      ) : (
        <>
          <nav aria-label={copy.months} className="mb-6 flex gap-2 overflow-x-auto pb-1">
            {data.months.map((month) => {
              const selected = month === data.month
              return (
                <LocaleLink
                  key={month}
                  to="/elo-gains"
                  search={{ month }}
                  className={
                    selected
                      ? "shrink-0 rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white"
                      : "shrink-0 rounded-lg bg-surface-muted px-3 py-1.5 text-sm text-ink-muted hover:text-brand"
                  }
                >
                  {formatMonth(month, locale)}
                </LocaleLink>
              )
            })}
          </nav>

          {data.complete ? (
            <MonthRecap
              month={data.month}
              rapid={data.rapid}
              blitz={data.blitz}
            />
          ) : null}

          <CadenceCharts
            month={data.month}
            rapid={data.rapid}
            blitz={data.blitz}
          />
        </>
      )}
    </PageShell>
  )
}

const PODIUM_STYLE = {
  1: {
    order: "order-2",
    avatar: 72,
    block: "h-24 sm:h-32",
    metal:
      "bg-[linear-gradient(180deg,#f3d98a_0%,#d4af37_42%,#b8860b_100%)] text-[#3d2e0a]",
    ring: "border-[#d4af37]",
  },
  2: {
    order: "order-1",
    avatar: 56,
    block: "h-16 sm:h-24",
    metal:
      "bg-[linear-gradient(180deg,#eceff2_0%,#c5c9ce_45%,#9aa1a8_100%)] text-[#2a2e32]",
    ring: "border-[#c5c9ce]",
  },
  3: {
    order: "order-3",
    avatar: 56,
    block: "h-12 sm:h-16",
    metal:
      "bg-[linear-gradient(180deg,#e0a36a_0%,#c4844a_45%,#8d5a2b_100%)] text-[#3a2210]",
    ring: "border-[#c4844a]",
  },
} as const

function MonthRecap({
  month,
  rapid,
  blitz,
}: {
  month: string
  rapid: MonthClimber[]
  blitz: MonthClimber[]
}) {
  const dict = useDictionary()
  const copy = dict.eloGains
  const locale = useLocale()
  const monthLabel = formatMonth(month, locale)

  return (
    <section className="mb-6 rounded-xl border border-border bg-surface px-4 py-5 shadow-sm sm:px-6 sm:py-6">
      <h2 className="font-display text-lg font-semibold sm:text-xl">
        {fill(copy.recapTitle, { month: monthLabel })}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
        {copy.recapLede}
      </p>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <CadencePodium title={dict.common.rapid} series={rapid} />
        <CadencePodium title={dict.common.blitz} series={blitz} />
      </div>
    </section>
  )
}

function CadencePodium({
  title,
  series,
}: {
  title: string
  series: MonthClimber[]
}) {
  const dict = useDictionary()
  const copy = dict.eloGains
  const winners = series.slice(0, MONTH_RECAP_WINNERS)

  return (
    <div>
      <h3 className="mb-4 text-center font-display text-base font-semibold">
        {title}
      </h3>
      {winners.length === 0 ? (
        <p className="text-center text-sm text-ink-muted">
          {fill(copy.recapEmpty, { cadence: title })}
        </p>
      ) : (
        <ol className="grid grid-cols-3 items-end gap-2 sm:gap-3">
          {winners.map((climber, index) => (
            <PodiumPlace
              key={climber.username}
              rank={(index + 1) as 1 | 2 | 3}
              climber={climber}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

function PodiumPlace({
  rank,
  climber,
}: {
  rank: 1 | 2 | 3
  climber: MonthClimber
}) {
  const copy = useDictionary().eloGains
  const style = PODIUM_STYLE[rank]
  const place = rank === 1 ? copy.first : rank === 2 ? copy.second : copy.third
  const endRating = climber.points.at(-1)?.rating

  return (
    <li className={`flex min-w-0 flex-col items-center ${style.order}`}>
      <a
        href={`https://www.chess.com/member/${encodeURIComponent(climber.username)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full flex-col items-center text-center transition hover:opacity-90"
      >
        {rank === 1 ? (
          <CrownIcon className="mb-1 h-5 w-5 text-[#d4af37] sm:h-6 sm:w-6" />
        ) : (
          <span className="mb-1 h-5 sm:h-6" aria-hidden />
        )}
        <div
          className={`flex items-center justify-center overflow-hidden rounded-full border-2 bg-surface-muted ${style.ring}`}
          style={{ width: style.avatar, height: style.avatar }}
        >
          <span className="text-base font-semibold text-ink-muted sm:text-lg">
            {climber.username.slice(0, 1).toUpperCase()}
          </span>
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-wood">
          {place}
        </p>
        <p className="mt-0.5 w-full truncate px-1 text-sm font-medium text-foreground">
          {climber.username}
        </p>
        <p className="mt-0.5 text-xs tabular-nums text-ink-muted">
          {fill(copy.gain, { gain: formatEloGain(climber.gain) })}
        </p>
        {endRating != null ? (
          <p className="text-xs tabular-nums text-ink-muted">{endRating}</p>
        ) : null}
      </a>
      <div
        className={`mt-3 flex w-full items-start justify-center rounded-t-lg pt-2 font-display text-xl font-semibold shadow-sm sm:text-2xl ${style.block} ${style.metal}`}
        aria-hidden
      >
        {rank}
      </div>
    </li>
  )
}

function CadenceCharts({
  month,
  rapid,
  blitz,
}: {
  month: string
  rapid: MonthClimber[]
  blitz: MonthClimber[]
}) {
  const dict = useDictionary()
  const copy = dict.eloGains
  const locale = useLocale()
  const monthLabel = formatMonth(month, locale)
  const gainText = (gain: number) => fill(copy.gain, { gain: formatEloGain(gain) })

  return (
    <div className="space-y-6">
      <EloGainChart
        month={month}
        title={dict.common.rapid}
        empty={fill(copy.empty, { cadence: dict.common.rapid })}
        aria={fill(copy.aria, { cadence: dict.common.rapid, month: monthLabel })}
        series={rapid}
        gainText={gainText}
      />
      <EloGainChart
        month={month}
        title={dict.common.blitz}
        empty={fill(copy.empty, { cadence: dict.common.blitz })}
        aria={fill(copy.aria, { cadence: dict.common.blitz, month: monthLabel })}
        series={blitz}
        gainText={gainText}
      />
    </div>
  )
}
