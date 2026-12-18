export const MERCH_SIZES = ["S", "M", "L", "XL", "XXL"] as const

export type MerchSize = (typeof MERCH_SIZES)[number]

export type MerchKind = "tshirt" | "hoodie"

export type MerchProductId = "tee-green" | "hoodie-green"

export type MerchProduct = {
  id: MerchProductId
  kind: MerchKind
}

export const MERCH_PRODUCTS: readonly MerchProduct[] = [
  { id: "tee-green", kind: "tshirt" },
  { id: "hoodie-green", kind: "hoodie" },
]

export const MERCH_IMAGE = "/merch-chessboards.jpg"
