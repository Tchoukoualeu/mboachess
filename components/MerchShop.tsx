import { useState } from "react"
import {
  MERCH_IMAGE,
  MERCH_PRODUCTS,
  MERCH_SIZES,
  type MerchProduct,
  type MerchSize,
} from "@/lib/merch"
import { useDictionary } from "@/lib/i18n"

function ProductCard({ product }: { product: MerchProduct }) {
  const copy = useDictionary().merch
  const [size, setSize] = useState<MerchSize>("M")
  const name = copy.products[product.id].name
  const description = copy.products[product.id].description

  return (
    <article className="flex flex-col rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
        {product.kind === "tshirt" ? copy.tshirt : copy.hoodie}
      </p>
      <h2 className="mt-1 font-display text-lg font-semibold tracking-tight">{name}</h2>
      <p className="mt-1.5 text-sm leading-6 text-ink-muted">{description}</p>

      <fieldset className="mt-4">
        <legend className="text-sm font-medium text-foreground">{copy.size}</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {MERCH_SIZES.map((option) => {
            const selected = option === size
            return (
              <button
                key={option}
                type="button"
                aria-pressed={selected}
                onClick={() => setSize(option)}
                className={`min-w-10 rounded-md border px-2.5 py-1.5 text-sm transition ${
                  selected
                    ? "border-brand bg-brand-muted font-medium text-brand"
                    : "border-border text-ink-muted hover:border-brand/40 hover:text-brand"
                }`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </fieldset>

      <button
        type="button"
        disabled
        className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg bg-brand/70 px-4 py-2.5 text-sm font-semibold text-white"
      >
        {copy.comingSoon}
      </button>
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

      <figure className="mb-6 overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <img
          src={MERCH_IMAGE}
          alt={copy.imageAlt}
          width={1280}
          height={720}
          className="h-auto w-full"
        />
      </figure>

      <p className="mb-6 rounded-xl border border-brand/20 bg-brand-muted/50 px-4 py-3 text-sm leading-6 text-foreground">
        {copy.banner}
      </p>

      <section aria-labelledby="merch-products" className="space-y-4">
        <h2 id="merch-products" className="sr-only">
          {copy.productsHeading}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {MERCH_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  )
}
