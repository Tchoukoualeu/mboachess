import { LocaleLink } from "@/components/LocaleLink"
import { MERCH_PRODUCTS, type MerchProduct } from "@/lib/merch"
import { useDictionary } from "@/lib/i18n"

function ProductCard({ product }: { product: MerchProduct }) {
  const copy = useDictionary().merch
  const item = copy.products[product.id]

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition hover:border-brand/40">
      <LocaleLink
        to="/merch/$id"
        params={{ id: product.id }}
        className="flex h-full flex-col"
      >
        <img
          src={product.image}
          alt={item.imageAlt}
          width={product.width}
          height={product.height}
          className="aspect-square w-full bg-[#f3efe8] object-cover"
        />
        <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            {product.kind === "tshirt" ? copy.tshirt : copy.hoodie}
          </p>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {item.name}
          </h2>
          <p className="text-sm leading-6 text-ink-muted">{item.description}</p>
          <p className="mt-auto pt-2 text-sm text-brand underline decoration-brand/30 underline-offset-2">
            {copy.viewDetails}
          </p>
        </div>
      </LocaleLink>
    </article>
  )
}

export function MerchShop() {
  const copy = useDictionary().merch

  return (
    <>
      <header className="mb-6 sm:mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
          {copy.kicker}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">{copy.lede}</p>
      </header>

      <p className="mb-6 rounded-xl border border-brand/20 bg-brand-muted/50 px-4 py-3 text-sm leading-6 text-foreground">
        {copy.banner}
      </p>

      <section aria-labelledby="merch-products">
        <h2 id="merch-products" className="sr-only">
          {copy.productsHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MERCH_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  )
}
