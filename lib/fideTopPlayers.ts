export type FideRatingType = "standard" | "rapid" | "blitz"

export type FidePlayer = {
  rank: number
  fideId: string
  name: string
  title: string | null
  rating: number
  worldRank: number | null
  gameCount: number
  birthday: string | null
  change: number
}

export type FideTopPlayersData = {
  standard: FidePlayer[]
  rapid: FidePlayer[]
  blitz: FidePlayer[]
  /** Rating list month from the API, `YYYY-MM`. */
  date: string | null
  fetchedAt: string
}

const TOP_N = 100
const CACHE_TTL_MS = 6 * 60 * 60 * 1000
const TYPES: FideRatingType[] = ["standard", "rapid", "blitz"]

type FideApiPlayer = {
  fideid?: string
  name?: string
  title?: string
  rating?: string | number
  rank?: number | null
  national_rank?: number | null
  games?: string | number
  birthday?: string
  change?: number
}

type FideApiPayload = {
  date?: string
  players?: FideApiPlayer[]
}

type CacheEntry = {
  at: number
  data: FideTopPlayersData
  refreshing: boolean
}

let cache: CacheEntry | null = null
let inflight: Promise<FideTopPlayersData> | null = null

function asNumber(value: string | number | null | undefined): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

type ParsedPlayer = Omit<FidePlayer, "rank"> & { nationalRank: number | null }

function toPlayer(entry: FideApiPlayer): ParsedPlayer | null {
  const fideId = entry.fideid?.trim()
  const name = entry.name?.trim()
  const rating = asNumber(entry.rating)
  if (!fideId || !name || rating == null) return null
  const title = entry.title?.trim() || null
  const birthday = entry.birthday?.trim()
  return {
    fideId,
    name,
    title,
    rating,
    worldRank: typeof entry.rank === "number" ? entry.rank : null,
    gameCount: asNumber(entry.games) ?? 0,
    birthday: birthday && birthday !== "0" ? birthday : null,
    change: typeof entry.change === "number" ? entry.change : 0,
    nationalRank: typeof entry.national_rank === "number" ? entry.national_rank : null,
  }
}

async function fetchType(
  type: FideRatingType,
): Promise<{ date: string | null; players: FidePlayer[] }> {
  const url = `https://fideratings.com/api/country/CMR?type=${type}&limit=${TOP_N}`
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "mboachess/1.0 (https://mboachess.com)",
    },
    cache: "no-store",
  })
  if (!response.ok) {
    throw new Error(`FIDE ${type} list failed (${response.status}).`)
  }
  const payload = (await response.json()) as FideApiPayload
  const parsed = (payload.players ?? [])
    .map(toPlayer)
    .filter((player): player is ParsedPlayer => player != null)
  parsed.sort((a, b) => {
    if (a.nationalRank != null && b.nationalRank != null) {
      return a.nationalRank - b.nationalRank
    }
    return b.rating - a.rating
  })
  const players = parsed.slice(0, TOP_N).map((player, index) => ({
    rank: index + 1,
    fideId: player.fideId,
    name: player.name,
    title: player.title,
    rating: player.rating,
    worldRank: player.worldRank,
    gameCount: player.gameCount,
    birthday: player.birthday,
    change: player.change,
  }))
  return { date: payload.date ?? null, players }
}

async function fetchFideTopPlayersUncached(): Promise<FideTopPlayersData> {
  const results = await Promise.allSettled(TYPES.map((type) => fetchType(type)))
  if (results.every((result) => result.status === "rejected")) {
    const reason = results[0].status === "rejected" ? results[0].reason : "unknown"
    throw reason instanceof Error ? reason : new Error("FIDE list failed.")
  }
  const data: FideTopPlayersData = {
    standard: [],
    rapid: [],
    blitz: [],
    date: null,
    fetchedAt: new Date().toISOString(),
  }
  results.forEach((result, index) => {
    if (result.status !== "fulfilled") return
    const type = TYPES[index]
    data[type] = result.value.players
    if (!data.date && result.value.date) data.date = result.value.date
  })
  return data
}

/** Top Cameroon FIDE players (CMR), up to 100 per list. Cached 6 hours. */
export async function getFideCameroonTopPlayers(): Promise<FideTopPlayersData> {
  const now = Date.now()

  if (cache) {
    if (now - cache.at >= CACHE_TTL_MS && !cache.refreshing) {
      cache.refreshing = true
      void fetchFideTopPlayersUncached()
        .then((fresh) => {
          cache = { at: Date.now(), data: fresh, refreshing: false }
        })
        .catch(() => {
          if (cache) cache.refreshing = false
        })
    }
    return cache.data
  }

  if (inflight) return inflight

  inflight = fetchFideTopPlayersUncached()
    .then((data) => {
      cache = { at: Date.now(), data, refreshing: false }
      return data
    })
    .finally(() => {
      inflight = null
    })

  return inflight
}
