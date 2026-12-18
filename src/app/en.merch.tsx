import { createFileRoute } from "@tanstack/react-router"
import { MerchPage, merchHead } from "./merch"

export const Route = createFileRoute("/en/merch")({
  head: () => merchHead("en"),
  component: MerchPage,
})
