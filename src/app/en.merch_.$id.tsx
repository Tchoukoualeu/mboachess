import { createFileRoute, notFound } from "@tanstack/react-router"
import { MerchProductPage } from "@/components/MerchProduct"
import { getMerchProduct, type MerchProduct } from "@/lib/merch"
import { merchProductHead } from "./merch_.$id"

export const Route = createFileRoute("/en/merch_/$id")({
  head: ({ loaderData, params }) => merchProductHead("en", loaderData, params.id),
  loader: ({ params }): MerchProduct => {
    const product = getMerchProduct(params.id)
    if (!product) throw notFound()
    return product
  },
  component: MerchProductPage,
})
