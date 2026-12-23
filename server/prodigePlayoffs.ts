import { createServerFn } from "@tanstack/react-start"
import { loadProdigePlayoffResults } from "@/lib/prodigePlayoffResults"

export const loadProdigePlayoffs = createServerFn({ method: "GET" }).handler(
  async () => loadProdigePlayoffResults(),
)
