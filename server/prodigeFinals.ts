import { createServerFn } from "@tanstack/react-start"
import { loadProdigeFinalsResults } from "@/lib/prodigeFinalsResults"

export const loadProdigeFinals = createServerFn({ method: "GET" }).handler(
  async () => loadProdigeFinalsResults(),
)
