import { useState } from "react"
import type { MonthClimber } from "@/lib/eloGains"
import { contiguousSegments, daysInMonth } from "@/lib/eloGains"
import { intlLocale, useLocale, type Locale } from "@/lib/i18n"

type Props = {
  month: string
  title: string
  empty: string
  aria: string
  series: MonthClimber[]
  gainText: (gain: number) => string
}

const VB_W = 720
const VB_H = 360
const PAD_L = 48
const PAD_R = 132
const PAD_T = 28
const PAD_B = 36
const PLOT_W = VB_W - PAD_L - PAD_R
const PLOT_H = VB_H - PAD_T - PAD_B
const LABEL_GAP = 22

const SERIES_STYLE = [
  { color: "var(--brand)", swatch: "bg-brand" },
  { color: "var(--wood)", swatch: "bg-wood" },
  { color: "var(--chart-blue)", swatch: "bg-chart-blue" },
  { color: "var(--chart-rust)", swatch: "bg-chart-rust" },
] as const

type PlotPoint = { x: number; y: number }

type CurvePoint = PlotPoint & {
  date: string
  rating: number
  day: number
}

type LineLabel = {
  username: string
  color: string
  x: number
  y: number
  labelY: number
}

function formatSigned(gain: number): string {
  if (gain > 0) return `+${gain}`
  return String(gain)
}

function niceStep(span: number, target: number): number {
  const rough = Math.max(span / target, 1)
  const pow = 10 ** Math.floor(Math.log10(rough))
  const scaled = rough / pow
  const nice = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10
  return nice * pow
}

function xOf(day: number, days: number): number {
  if (days <= 1) return PAD_L + PLOT_W / 2
  return PAD_L + ((day - 1) / (days - 1)) * PLOT_W
}

function yOf(rating: number, yMin: number, yMax: number): number {
  const span = yMax - yMin || 1
  return PAD_T + PLOT_H - ((rating - yMin) / span) * PLOT_H
}

function dayNumber(date: string): number {
  return Number(date.slice(8, 10))
}

function dayFromX(x: number, days: number): number {
  if (days <= 1) return 1
  const day = Math.round(((x - PAD_L) / PLOT_W) * (days - 1)) + 1
  return Math.min(days, Math.max(1, day))
}

function formatHoverDate(date: string, locale: Locale): string {
  const [year, month, day] = date.split("-").map(Number)
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

function fmt(point: PlotPoint): string {
  return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`
}

/** Monotone cubic so a daily series stays smooth without inventing peaks. */
function smoothLine(points: PlotPoint[]): string {
  const n = points.length
  if (n < 2) return ""
  if (n === 2) return `M ${fmt(points[0])} L ${fmt(points[1])}`

  const slope: number[] = []
  const dx: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x || 1
    slope[i] = (points[i + 1].y - points[i].y) / dx[i]
  }

  const tangent = [slope[0]]
  for (let i = 1; i < n - 1; i++) {
    tangent[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2
  }
  tangent[n - 1] = slope[n - 2]

  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tangent[i] = 0
      tangent[i + 1] = 0
      continue
    }
    const a = tangent[i] / slope[i]
    const b = tangent[i + 1] / slope[i]
    const size = a * a + b * b
    if (size > 9) {
      const scale = 3 / Math.sqrt(size)
      tangent[i] = scale * a * slope[i]
      tangent[i + 1] = scale * b * slope[i]
    }
  }

  let path = `M ${fmt(points[0])}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i]
    const c1x = points[i].x + h / 3
    const c1y = points[i].y + (tangent[i] * h) / 3
    const c2x = points[i + 1].x - h / 3
    const c2y = points[i + 1].y - (tangent[i + 1] * h) / 3
    path += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${fmt(points[i + 1])}`
  }
  return path
}

function spreadLabels(labels: LineLabel[]) {
  const sorted = [...labels].sort((a, b) => a.y - b.y)
  for (const label of sorted) label.labelY = label.y
  for (let i = 1; i < sorted.length; i++) {
    const min = sorted[i - 1].labelY + LABEL_GAP
    if (sorted[i].labelY < min) sorted[i].labelY = min
  }
  const bottom = PAD_T + PLOT_H
  const overflow = (sorted.at(-1)?.labelY ?? bottom) - bottom
  if (overflow > 0) {
    for (const label of sorted) label.labelY -= overflow
  }
  const top = sorted[0]?.labelY ?? PAD_T
  if (top < PAD_T) {
    const shift = PAD_T - top
    for (const label of sorted) label.labelY += shift
  }
}

export function EloGainChart({
  month,
  title,
  empty,
  aria,
  series,
  gainText,
}: Props) {
  const days = daysInMonth(month)
  const ratings = series.flatMap((climber) =>
    climber.points.map((point) => point.rating),
  )

  return (
    <section className="rounded-xl border border-border bg-surface shadow-sm">
      <div className="border-b border-border px-4 py-4 sm:px-6">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        {series.length > 0 ? (
          <ul className="mt-3 flex flex-row flex-wrap gap-2">
            {series.map((climber, index) => {
              const style = SERIES_STYLE[index % SERIES_STYLE.length]
              return (
                <li key={climber.username}>
                  <a
                    href={`https://www.chess.com/member/${encodeURIComponent(climber.username)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-surface-muted px-2.5 py-1.5 text-sm hover:text-brand"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${style.swatch}`}
                      aria-hidden
                    />
                    <span className="font-medium">{climber.username}</span>
                    <span className="tabular-nums text-ink-muted">
                      {gainText(climber.gain)}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">{empty}</p>
        )}
      </div>

      {ratings.length > 0 ? (
        <ChartPlot
          aria={aria}
          days={days}
          series={series}
          ratings={ratings}
        />
      ) : null}
    </section>
  )
}

function ChartPlot({
  aria,
  days,
  series,
  ratings,
}: {
  aria: string
  days: number
  series: MonthClimber[]
  ratings: number[]
}) {
  const locale = useLocale()
  const [hoverDay, setHoverDay] = useState<number | null>(null)
  const min = Math.min(...ratings)
  const max = Math.max(...ratings)
  const span = Math.max(max - min, 40)
  const pad = span * 0.16
  const yMin = Math.floor((min - pad) / 10) * 10
  const yMax = Math.ceil((max + pad) / 10) * 10
  const yStep = niceStep(yMax - yMin, 4)
  const yTicks: number[] = []
  const firstTick = Math.ceil(yMin / yStep) * yStep
  for (let tick = firstTick; tick <= yMax; tick += yStep) yTicks.push(tick)

  const xTicks = [1]
  for (let day = 8; day < days; day += 7) xTicks.push(day)
  const lastTick = xTicks[xTicks.length - 1]
  if (lastTick !== days) {
    if (days - lastTick < 4) xTicks[xTicks.length - 1] = days
    else xTicks.push(days)
  }

  const drawn = series.map((climber, index) => {
    const style = SERIES_STYLE[index % SERIES_STYLE.length]
    const points: CurvePoint[] = climber.points.map((point) => ({
      x: xOf(dayNumber(point.date), days),
      y: yOf(point.rating, yMin, yMax),
      date: point.date,
      rating: point.rating,
      day: dayNumber(point.date),
    }))
    const byDate = new Map(points.map((point) => [point.date, point]))
    const segments = contiguousSegments(climber.points)
      .map((segment) =>
        segment.flatMap((point) => {
          const plotted = byDate.get(point.date)
          return plotted ? [plotted] : []
        }),
      )
      .filter((segment) => segment.length > 0)
    return {
      climber,
      color: style.color,
      points,
      segments,
      last: segments.at(-1)?.at(-1),
    }
  })

  const hoverRows =
    hoverDay == null
      ? []
      : drawn.flatMap((line) => {
          const point = line.points.find((item) => item.day === hoverDay)
          if (!point) return []
          return [{ username: line.climber.username, color: line.color, point }]
        })
  const hoverX = hoverRows.length > 0 ? xOf(hoverDay ?? 1, days) : null
  const hoverDate = hoverRows[0]?.point.date

  function onMove(event: React.PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const matrix = svg.getScreenCTM()
    if (!matrix) return
    const loc = point.matrixTransform(matrix.inverse())
    const inside =
      loc.x >= PAD_L &&
      loc.x <= PAD_L + PLOT_W &&
      loc.y >= PAD_T &&
      loc.y <= PAD_T + PLOT_H
    setHoverDay(inside ? dayFromX(loc.x, days) : null)
  }

  const labels: LineLabel[] = drawn.flatMap((line) =>
    line.last
      ? [{ username: line.climber.username, color: line.color, x: line.last.x, y: line.last.y, labelY: line.last.y }]
      : [],
  )
  spreadLabels(labels)

  return (
    <div className="px-2 py-3 sm:px-4">
      <div className="relative">
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="block h-auto w-full cursor-crosshair"
          role="img"
          aria-label={aria}
          onPointerMove={onMove}
          onPointerLeave={() => setHoverDay(null)}
        >
          {yTicks.map((tick) => {
            const y = yOf(tick, yMin, yMax)
            return (
              <g key={tick}>
                <line
                  x1={PAD_L}
                  x2={PAD_L + PLOT_W}
                  y1={y}
                  y2={y}
                  className="stroke-border"
                  strokeWidth={1}
                />
                <text
                  x={PAD_L - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-ink-muted text-[12px]"
                >
                  {tick}
                </text>
              </g>
            )
          })}
          {xTicks.map((day) => (
            <text
              key={day}
              x={xOf(day, days)}
              y={VB_H - 12}
              textAnchor="middle"
              className="fill-ink-muted text-[12px]"
            >
              {day}
            </text>
          ))}
          {[...drawn].reverse().map((line) => (
            <g key={line.climber.username}>
              {line.segments.map((segment) => {
                const d = smoothLine(segment)
                if (!d) return null
                return (
                  <g key={`${segment[0].x}-${segment[0].y}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke="var(--surface)"
                      strokeWidth={6}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </g>
                )
              })}
              {line.last ? (
                <>
                  <circle cx={line.last.x} cy={line.last.y} r={5} fill="var(--surface)" />
                  <circle cx={line.last.x} cy={line.last.y} r={3.25} fill={line.color} />
                </>
              ) : null}
            </g>
          ))}
          {labels.map((label) =>
            Math.abs(label.labelY - label.y) > 8 ? (
              <line
                key={`${label.username}-leader`}
                x1={label.x + 6}
                x2={label.x + 12}
                y1={label.y}
                y2={label.labelY}
                stroke={label.color}
                strokeWidth={1}
                strokeOpacity={0.45}
              />
            ) : null,
          )}
          {hoverX != null ? (
            <g>
              <line
                x1={hoverX}
                x2={hoverX}
                y1={PAD_T}
                y2={PAD_T + PLOT_H}
                stroke="var(--foreground)"
                strokeOpacity={0.28}
                strokeWidth={1}
              />
              {hoverRows.map((row) => (
                <g key={row.username}>
                  <circle cx={row.point.x} cy={row.point.y} r={5.5} fill="var(--surface)" />
                  <circle cx={row.point.x} cy={row.point.y} r={3.5} fill={row.color} />
                </g>
              ))}
            </g>
          ) : null}
        </svg>
        {hoverX != null && hoverDate ? (
          <div
            className="pointer-events-none absolute z-10 min-w-32 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs shadow-sm"
            style={{
              left: `clamp(0.25rem, ${(hoverX / VB_W) * 100}%, calc(100% - 9.5rem))`,
              top: "0.35rem",
              transform: "translateX(-40%)",
            }}
          >
            <div className="font-semibold">{formatHoverDate(hoverDate, locale)}</div>
            <ul className="mt-1 space-y-0.5">
              {hoverRows.map((row) => (
                <li key={row.username} className="flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: row.color }}
                    aria-hidden
                  />
                  <span className="min-w-0 truncate font-medium">{row.username}</span>
                  <span className="ml-auto pl-3 tabular-nums text-ink-muted">
                    {row.point.rating}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {labels.map((label) => (
          <span
            key={label.username}
            className="pointer-events-none absolute truncate bg-surface/90 px-1 text-xs font-semibold leading-none"
            style={{
              left: `${((label.x + 12) / VB_W) * 100}%`,
              top: `${(label.labelY / VB_H) * 100}%`,
              maxWidth: "16%",
              transform: "translateY(-50%)",
              color: label.color,
            }}
            title={label.username}
          >
            {label.username}
          </span>
        ))}
      </div>
    </div>
  )
}

export function formatEloGain(gain: number): string {
  return formatSigned(gain)
}
