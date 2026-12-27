import {
  getDictionary,
  localizePath,
  ogLocale,
  type Locale,
} from "@/lib/i18n"
import { MERCH_PRODUCTS, merchProductPath } from "@/lib/merch"

const SITE_URL = "https://mboachess.com"
const SITE_NAME = "mboachess"
const OG_IMAGE = `${SITE_URL}/og.png`

type PageSeo = {
  title: string
  description: string
  /** Unprefixed path, such as `/puzzles`. */
  path: string
  locale?: Locale
  type?: "website" | "article"
  /** Site path (`/file.jpg`) or absolute URL. Defaults to the site share image. */
  image?: string
  imageAlt?: string
  imageWidth?: number
  imageHeight?: number
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

export function pageHead({
  title,
  description,
  path,
  locale = "fr",
  type = "website",
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  jsonLd,
}: PageSeo) {
  const localizedPath = localizePath(path, locale)
  const url = `${SITE_URL}${localizedPath}`
  const frenchUrl = `${SITE_URL}${localizePath(path, "fr")}`
  const englishUrl = `${SITE_URL}${localizePath(path, "en")}`
  const alternateLocale = locale === "fr" ? "en_US" : "fr_FR"
  const imageUrl = image
    ? image.startsWith("http")
      ? image
      : `${SITE_URL}${image}`
    : OG_IMAGE

  const scripts = jsonLd
    ? [
        {
          type: "application/ld+json",
          children: JSON.stringify(jsonLd),
        },
      ]
    : []

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:type", content: type },
      { property: "og:image", content: imageUrl },
      ...(imageAlt
        ? [{ property: "og:image:alt", content: imageAlt }]
        : []),
      ...(imageWidth
        ? [{ property: "og:image:width", content: String(imageWidth) }]
        : []),
      ...(imageHeight
        ? [{ property: "og:image:height", content: String(imageHeight) }]
        : []),
      { property: "og:locale", content: ogLocale(locale) },
      { property: "og:locale:alternate", content: alternateLocale },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
      ...(imageAlt
        ? [{ name: "twitter:image:alt", content: imageAlt }]
        : []),
    ],
    links: [
      { rel: "canonical", href: url },
      { rel: "alternate", hrefLang: "fr", href: frenchUrl },
      { rel: "alternate", hrefLang: "en", href: englishUrl },
      { rel: "alternate", hrefLang: "x-default", href: frenchUrl },
    ],
    scripts,
  }
}

export function websiteJsonLd(locale: Locale = "fr") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: locale,
    description: getDictionary(locale).home.jsonLd,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/queen.png`,
    },
  }
}

export function webPageJsonLd({
  title,
  description,
  path,
  locale = "fr",
}: {
  title: string
  description: string
  path: string
  locale?: Locale
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    inLanguage: locale,
    url: `${SITE_URL}${localizePath(path, locale)}`,
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
  }
}

export const PUBLIC_ROUTES = [
  { path: "/", changefreq: "daily", priority: "1" },
  { path: "/puzzles", changefreq: "weekly", priority: "0.8" },
  { path: "/chess-cameroon", changefreq: "weekly", priority: "0.8" },
  { path: "/prodige-league", changefreq: "weekly", priority: "0.8" },
  { path: "/prodige-league/rewards", changefreq: "weekly", priority: "0.7" },
  { path: "/prodige-league/playoffs", changefreq: "daily", priority: "0.7" },
  { path: "/prodige-league/finals", changefreq: "daily", priority: "0.7" },
  { path: "/prodige-league/arena/1", changefreq: "weekly", priority: "0.6" },
  { path: "/prodige-league/arena/2", changefreq: "weekly", priority: "0.6" },
  { path: "/prodige-league/arena/3", changefreq: "weekly", priority: "0.6" },
  { path: "/prodige-league/arena/4", changefreq: "weekly", priority: "0.6" },
  { path: "/prodige-league/arena/5", changefreq: "weekly", priority: "0.6" },
  { path: "/prodige-league/arena/6", changefreq: "weekly", priority: "0.6" },
  { path: "/top-cameroon-chess-players", changefreq: "daily", priority: "0.8" },
  { path: "/tournaments", changefreq: "daily", priority: "0.7" },
  { path: "/tournaments/past-online", changefreq: "weekly", priority: "0.6" },
  { path: "/clubs", changefreq: "weekly", priority: "0.7" },
  { path: "/content-creators", changefreq: "weekly", priority: "0.7" },
  { path: "/rating-speed-run", changefreq: "daily", priority: "0.7" },
  { path: "/elo-gains", changefreq: "monthly", priority: "0.6" },
  { path: "/merch", changefreq: "weekly", priority: "0.7" },
  ...MERCH_PRODUCTS.map((product) => ({
    path: merchProductPath(product.id),
    changefreq: "weekly" as const,
    priority: "0.6",
  })),
] as const

export { SITE_URL, SITE_NAME, OG_IMAGE }
