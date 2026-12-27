import { createServerFn } from "@tanstack/react-start"
import { fetchPlayerSnapshot } from "@/lib/chesscom"
import { normalizeChesscomUsername } from "@/lib/chesscomUsernames"
import {
  loadProdigePlayerProfile,
  type ProdigePlayerProfile,
} from "@/lib/prodigeArenaResults"
import { loadProdigeFinalsPlayer } from "@/lib/prodigeFinalsResults"
import type { ProdigeFinalsPlayerMatch } from "@/lib/prodigeFinals"
import { loadProdigePlayoffPlayer } from "@/lib/prodigePlayoffResults"
import type { ProdigePlayoffPlayerMatch } from "@/lib/prodigePlayoffs"

export type ProdigePlayerPageData = ProdigePlayerProfile & {
  avatarUrl: string | null
  countryCode: string | null
  rapid: number | null
  blitz: number | null
  bullet: number | null
  playoffs: ProdigePlayoffPlayerMatch[]
  finals: ProdigeFinalsPlayerMatch[]
}

export const loadProdigePlayer = createServerFn({ method: "GET" })
  .validator((data: string) => data)
  .handler(async ({ data }): Promise<ProdigePlayerPageData | null> => {
    const username = normalizeChesscomUsername(data)
    if (!username) return null

    const profile = await loadProdigePlayerProfile(username)
    if (!profile) return null

    const [snapshot, playoffs, finals] = await Promise.all([
      fetchPlayerSnapshot(profile.username).catch(() => null),
      loadProdigePlayoffPlayer(profile.username).catch(() => []),
      loadProdigeFinalsPlayer(profile.username).catch(() => []),
    ])
    return {
      ...profile,
      avatarUrl: snapshot?.avatarUrl ?? null,
      countryCode: snapshot?.countryCode ?? null,
      rapid: snapshot?.rapid ?? null,
      blitz: snapshot?.blitz ?? null,
      bullet: snapshot?.bullet ?? null,
      playoffs,
      finals,
    }
  })
