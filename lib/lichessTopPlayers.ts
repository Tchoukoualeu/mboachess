export type LichessTopMode = "blitz" | "rapid"

export type LichessTopPlayer = {
  rank: number
  username: string
  title: string | null
  rating: number
  gameCount: number
}

export type LichessTopPlayersData = {
  blitz: LichessTopPlayer[]
  rapid: LichessTopPlayer[]
  fetchedAt: string
}

const LICHESS_USER_AGENT = "mboachess/1.0 (https://mboachess.com)"
const TOP_N = 100
const MIN_GAMES = 5
const CACHE_TTL_MS = 30 * 60 * 1000
/** Public Cameroon teams and clubs. Listed largest first so a rate limit still keeps the top. */
const TEAM_IDS = [
  "cameroon",
  "team-cameroon",
  "cameroon-chess-team",
  "the-biyem-assi-chess-club",
  "team-cameroun-2024",
  "enspy-chess-club",
  "cameroon-online-chess-club",
  "biyem-assi-chess-club",
  "cameroun",
]

type LichessPerf = { games?: number; rating?: number }

type LichessUser = {
  username?: string
  title?: string
  disabled?: boolean
  tosViolation?: boolean
  profile?: { flag?: string }
  perfs?: Partial<Record<LichessTopMode, LichessPerf>>
}

type CacheEntry = {
  at: number
  data: LichessTopPlayersData
  refreshing: boolean
}

let cache: CacheEntry | null = null
let inflight: Promise<LichessTopPlayersData> | null = null

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function lichessFetch(
  url: string,
  init: { method?: string; body?: string; accept?: string } = {},
): Promise<Response> {
  const run = () =>
    fetch(url, {
      method: init.method,
      body: init.body,
      headers: {
        "User-Agent": LICHESS_USER_AGENT,
        Accept: init.accept ?? "application/json",
        ...(init.body ? { "Content-Type": "text/plain" } : {}),
      },
      cache: "no-store",
    })

  const response = await run()
  if (response.status !== 429) return response
  await sleep(400)
  return run()
}

async function mapPool<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let next = 0
  async function worker() {
    while (next < items.length) {
      const index = next
      next += 1
      results[index] = await fn(items[index] as T)
    }
  }
  const workers = Math.min(limit, items.length)
  await Promise.all(Array.from({ length: workers }, () => worker()))
  return results
}

async function teamMemberIds(teamId: string): Promise<string[]> {
  const response = await lichessFetch(
    `https://lichess.org/api/team/${encodeURIComponent(teamId)}/users`,
    { accept: "application/x-ndjson" },
  )
  if (response.status === 401 || response.status === 403 || response.status === 404) {
    return []
  }
  if (!response.ok) {
    throw new Error(`Lichess team ${teamId} failed (${response.status}).`)
  }
  const ids: string[] = []
  for (const line of (await response.text()).split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) continue
    try {
      const member = JSON.parse(trimmed) as { id?: string }
      if (member.id) ids.push(member.id)
    } catch {
      // Ignore a truncated line and keep the rest of the team.
    }
  }
  return ids
}

async function fetchUsers(ids: string[]): Promise<LichessUser[]> {
  const users: LichessUser[] = []
  for (let index = 0; index < ids.length; index += 300) {
    const response = await lichessFetch("https://lichess.org/api/users", {
      method: "POST",
      body: ids.slice(index, index + 300).join(","),
    })
    if (!response.ok) {
      throw new Error(`Lichess users failed (${response.status}).`)
    }
    users.push(...((await response.json()) as LichessUser[]))
  }
  return users
}

function rankMode(users: LichessUser[], mode: LichessTopMode): LichessTopPlayer[] {
  const ranked: Omit<LichessTopPlayer, "rank">[] = []
  for (const user of users) {
    if (user.disabled || user.tosViolation || user.title === "BOT") continue
    if (user.profile?.flag !== "CM") continue
    const username = user.username?.trim()
    const stat = user.perfs?.[mode]
    if (!username || !stat || typeof stat.rating !== "number") continue
    const gameCount = stat.games ?? 0
    if (gameCount < MIN_GAMES) continue
    ranked.push({
      username,
      title: user.title?.trim() || null,
      rating: stat.rating,
      gameCount,
    })
  }
  ranked.sort(
    (a, b) =>
      b.rating - a.rating ||
      b.gameCount - a.gameCount ||
      a.username.localeCompare(b.username),
  )
  return ranked.slice(0, TOP_N).map((player, index) => ({
    rank: index + 1,
    ...player,
  }))
}

async function fetchLichessTopPlayersUncached(): Promise<LichessTopPlayersData> {
  const memberLists = await mapPool(TEAM_IDS, 3, async (teamId) => {
    try {
      return await teamMemberIds(teamId)
    } catch {
      return [] as string[]
    }
  })
  const ids = new Set(memberLists.flat())
  if (ids.size === 0) {
    throw new Error("No public Lichess Cameroon team members.")
  }
  const users = await fetchUsers([...ids])
  return {
    blitz: rankMode(users, "blitz"),
    rapid: rankMode(users, "rapid"),
    fetchedAt: new Date().toISOString(),
  }
}

/**
 * Up to 100 Cameroon Lichess players in blitz and rapid.
 * Lichess has no country leaderboard, so this uses players who set Cameroon
 * on their profile and belong to a public Cameroon team or club. Cached 30m.
 */
export async function getLichessCameroonTopPlayers(): Promise<LichessTopPlayersData> {
  const now = Date.now()

  if (cache) {
    if (now - cache.at >= CACHE_TTL_MS && !cache.refreshing) {
      cache.refreshing = true
      void fetchLichessTopPlayersUncached()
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

  inflight = fetchLichessTopPlayersUncached()
    .then((data) => {
      cache = { at: Date.now(), data, refreshing: false }
      return data
    })
    .finally(() => {
      inflight = null
    })

  return inflight
}
