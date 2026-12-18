import { createFileRoute } from "@tanstack/react-router"
import { MerchShop } from "@/components/MerchShop"
import { PageShell } from "@/components/PageShell"
import { getDictionary, type Locale } from "@/lib/i18n"
import { MERCH_IMAGE } from "@/lib/merch"
import { pageHead, webPageJsonLd } from "@/lib/seo"

export function merchHead(locale: Locale) {
  const copy = getDictionary(locale).merch
  return pageHead({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: "/merch",
    locale,
    image: MERCH_IMAGE,
    imageAlt: copy.imageAlt,
    imageWidth: 1280,
    imageHeight: 720,
    jsonLd: webPageJsonLd({
      title: copy.metaTitle,
      description: copy.metaDescription,
      path: "/merch",
      locale,
    }),
  })
}

export const Route = createFileRoute("/merch")({
  head: () => merchHead("fr"),
  component: MerchPage,
})

export function MerchPage() {
  return (
    <PageShell wide>
      <MerchShop />
    </PageShell>
  )
}
