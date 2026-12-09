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
type TeamHit = { id?: string; name?: string }

type TeamSearch = {
  nbPages?: number
  currentPageResults?: TeamHit[]
}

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

function isCameroonTeam(id: string, name: string): boolean {
  const blob = `${id} ${name}`.toLowerCase()
  if (/(africhess|georgia|spider|ghost)/.test(blob)) return false
  return /(cameroon|cameroun|biyem|enspy)/.test(blob)
}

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

  let delay = 1000
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await run()
    if (response.status !== 429) return response
    await sleep(delay)
    delay *= 2
  }
  return run()
}

async function discoverTeamIds(): Promise<string[]> {
  const ids = new Set<string>()
  for (const query of ["cameroon", "cameroun"]) {
    for (let page = 1; page <= 3; page += 1) {
      const url = `https://lichess.org/api/team/search?text=${encodeURIComponent(query)}&page=${page}`
      const response = await lichessFetch(url)
      if (!response.ok) {
        throw new Error(`Lichess team search failed (${response.status}).`)
      }
      const payload = (await response.json()) as TeamSearch
      for (const team of payload.currentPageResults ?? []) {
        if (!team.id || !team.name) continue
        if (!isCameroonTeam(team.id, team.name)) continue
        ids.add(team.id)
      }
      if (page >= (payload.nbPages ?? 1)) break
    }
  }
  return [...ids]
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
  const teamIds = await discoverTeamIds()
  const ids = new Set<string>()
  for (const teamId of teamIds) {
    try {
      for (const id of await teamMemberIds(teamId)) ids.add(id)
    } catch {
      // A team that stays rate-limited is skipped. The big clubs still rank.
    }
    await sleep(250)
  }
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
