import posthog from "posthog-js"

type AnalyticsValue = string | number | boolean | null

/** Named product events. Page views stay on PostHog's automatic capture. */
export const analyticsEvent = {
  playerSubmitted: "player_submitted",
  playerSearched: "player_searched",
  tournamentSubmitted: "tournament_submitted",
  clubSubmitted: "club_submitted",
  creatorSubmitted: "creator_submitted",
  speedRunCreated: "speed_run_created",
  speedRunJoined: "speed_run_joined",
  puzzleStarted: "puzzle_started",
  puzzleSolved: "puzzle_solved",
  puzzleSolutionViewed: "puzzle_solution_viewed",
  puzzleHintUsed: "puzzle_hint_used",
  puzzleLoadFailed: "puzzle_load_failed",
  languageChanged: "language_changed",
  topPlayersFiltered: "top_players_filtered",
} as const

export type AnalyticsEventName =
  (typeof analyticsEvent)[keyof typeof analyticsEvent]

export function track(
  event: AnalyticsEventName,
  properties?: Record<string, AnalyticsValue>,
) {
  if (typeof window === "undefined") return
  posthog.capture(event, properties)
}

/** Attached to every later event, including automatic page views. */
export function registerAnalyticsContext(
  properties: Record<string, AnalyticsValue>,
) {
  if (typeof window === "undefined") return
  posthog.register(properties)
}
