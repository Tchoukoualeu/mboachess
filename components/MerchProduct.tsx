import { useState } from "react"
import { LocaleLink } from "@/components/LocaleLink"
import { MerchSizePicker } from "@/components/MerchSizePicker"
import { PageShell } from "@/components/PageShell"
import { useDictionary, useRouteLoaderData } from "@/lib/i18n"
import {
  relatedMerchProducts,
  type MerchProduct,
  type MerchSize,
} from "@/lib/merch"

export function MerchProductPage() {
  const copy = useDictionary().merch
  const product = useRouteLoaderData<MerchProduct>()
  const item = copy.products[product.id]
  const [size, setSize] = useState<MerchSize>("M")
  const related = relatedMerchProducts(product.id)

  return (
    <PageShell wide>
      <p className="mb-4">
        <LocaleLink
          to="/merch"
          className="text-sm text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
        >
          {copy.back}
        </LocaleLink>
      </p>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-10">
        <img
          src={product.image}
          alt={item.imageAlt}
          width={product.width}
          height={product.height}
          className="aspect-square w-full rounded-xl border border-border bg-[#f3efe8] object-cover"
        />

        <div className="flex flex-col gap-5">
          <header>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              {product.kind === "tshirt" ? copy.tshirt : copy.hoodie}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {item.name}
            </h1>
            <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-base sm:leading-7">
              {item.description}
            </p>
          </header>

          <p className="rounded-xl border border-brand/20 bg-brand-muted/50 px-4 py-3 text-sm leading-6 text-foreground">
            {copy.banner}
          </p>

          <MerchSizePicker size={size} onChange={setSize} />

          <button
            type="button"
            disabled
            className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg bg-brand/70 px-4 py-2.5 text-sm font-semibold text-white sm:w-auto sm:min-w-48"
          >
            {copy.comingSoon}
          </button>

          <section aria-labelledby="merch-details">
            <h2
              id="merch-details"
              className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted"
            >
              {copy.details}
            </h2>
            <dl className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-surface p-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  {copy.colour}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {copy.colourValue}
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  {copy.sizes}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {copy.sizesValue}
                </dd>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                  {copy.print}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {copy.printValue}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-10" aria-labelledby="merch-related">
          <h2
            id="merch-related"
            className="mb-4 font-display text-xl font-semibold tracking-tight"
          >
            {copy.more}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((relatedProduct) => {
              const relatedItem = copy.products[relatedProduct.id]
              return (
                <LocaleLink
                  key={relatedProduct.id}
                  to="/merch/$id"
                  params={{ id: relatedProduct.id }}
                  className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition hover:border-brand/40"
                >
                  <img
                    src={relatedProduct.image}
                    alt={relatedItem.imageAlt}
                    width={relatedProduct.width}
                    height={relatedProduct.height}
                    className="aspect-square w-full bg-[#f3efe8] object-cover"
                  />
                  <div className="p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                      {relatedProduct.kind === "tshirt" ? copy.tshirt : copy.hoodie}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold tracking-tight">
                      {relatedItem.name}
                    </p>
                  </div>
                </LocaleLink>
              )
            })}
          </div>
        </section>
      ) : null}
    </PageShell>
  )
}
