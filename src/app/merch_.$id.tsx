import { createFileRoute, notFound } from "@tanstack/react-router"
import { MerchProductPage } from "@/components/MerchProduct"
import { fill, getDictionary, type Locale } from "@/lib/i18n"
import { getMerchProduct, merchProductPath, type MerchProduct } from "@/lib/merch"
import { pageHead } from "@/lib/seo"

export function merchProductHead(
  locale: Locale,
  loaderData: unknown,
  id: string,
) {
  const copy = getDictionary(locale).merch
  const product = (loaderData as MerchProduct | undefined) ?? getMerchProduct(id)
  const item = product ? copy.products[product.id] : undefined
  const title = item ? fill(copy.detailMeta, { name: item.name }) : copy.metaTitle
  const description = item?.description ?? copy.metaDescription
  const path = product ? merchProductPath(product.id) : `/merch/${id}`

  return pageHead({
    title,
    description,
    path,
    locale,
    image: product?.image,
    imageAlt: item?.imageAlt,
    imageWidth: product?.width,
    imageHeight: product?.height,
  })
}

export const Route = createFileRoute("/merch_/$id")({
  head: ({ loaderData, params }) => merchProductHead("fr", loaderData, params.id),
  loader: ({ params }): MerchProduct => {
    const product = getMerchProduct(params.id)
    if (!product) throw notFound()
    return product
  },
  component: MerchProductPage,
})
