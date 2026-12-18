export const MERCH_SIZES = ["S", "M", "L", "XL", "XXL"] as const

export type MerchSize = (typeof MERCH_SIZES)[number]

export type MerchKind = "tshirt" | "hoodie"

export type MerchProductId =
  | "tee-green"
  | "tee-got-this"
  | "tee-knight"
  | "tee-thinking"
  | "tee-think"
  | "tee-queen"
  | "tee-gambit"
  | "tee-moon"
  | "tee-gold-king"
  | "tee-cruelty"
  | "tee-trio"
  | "tee-passant"
  | "tee-collage"
  | "tee-passant-ornate"
  | "tee-panels"
  | "tee-passant-row"
  | "hoodie-green"

export type MerchProduct = {
  id: MerchProductId
  kind: MerchKind
  image: string
  width: number
  height: number
}

function tee(id: MerchProductId, file: string): MerchProduct {
  return {
    id,
    kind: "tshirt",
    image: file,
    width: 1024,
    height: 1024,
  }
}

export const MERCH_PRODUCTS: readonly MerchProduct[] = [
  tee("tee-green", "/merch-tshirt.jpg"),
  tee("tee-got-this", "/merch-tee-got-this.jpg"),
  tee("tee-knight", "/merch-tee-knight.jpg"),
  tee("tee-thinking", "/merch-tee-thinking.jpg"),
  tee("tee-think", "/merch-tee-think.jpg"),
  tee("tee-queen", "/merch-tee-queen.jpg"),
  tee("tee-gambit", "/merch-tee-gambit.jpg"),
  tee("tee-moon", "/merch-tee-moon.jpg"),
  tee("tee-gold-king", "/merch-tee-gold-king.jpg"),
  tee("tee-cruelty", "/merch-tee-cruelty.jpg"),
  tee("tee-trio", "/merch-tee-trio.jpg"),
  tee("tee-passant", "/merch-tee-passant.jpg"),
  tee("tee-collage", "/merch-tee-collage.jpg"),
  tee("tee-passant-ornate", "/merch-tee-passant-ornate.jpg"),
  tee("tee-panels", "/merch-tee-panels.jpg"),
  tee("tee-passant-row", "/merch-tee-passant-row.jpg"),
  {
    id: "hoodie-green",
    kind: "hoodie",
    image: "/merch-hoodie.jpg",
    width: 1024,
    height: 1024,
  },
]

/** Shared shop photo used for social previews. */
export const MERCH_IMAGE = "/merch-chessboards.jpg"

export function isMerchProductId(value: string): value is MerchProductId {
  return MERCH_PRODUCTS.some((product) => product.id === value)
}

export function getMerchProduct(id: string): MerchProduct | undefined {
  return MERCH_PRODUCTS.find((product) => product.id === id)
}

export function merchProductPath(id: MerchProductId): string {
  return `/merch/${id}`
}

export function relatedMerchProducts(
  id: MerchProductId,
  count = 3,
): MerchProduct[] {
  const index = MERCH_PRODUCTS.findIndex((product) => product.id === id)
  if (index < 0) return []
  const related: MerchProduct[] = []
  for (
    let offset = 1;
    related.length < count && offset < MERCH_PRODUCTS.length;
    offset += 1
  ) {
    related.push(MERCH_PRODUCTS[(index + offset) % MERCH_PRODUCTS.length])
  }
  return related
}
