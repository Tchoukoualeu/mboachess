export const MERCH_SIZES = ["S", "M", "L", "XL", "XXL"] as const

export type MerchSize = (typeof MERCH_SIZES)[number]

export type MerchKind = "tshirt" | "hoodie"

export type MerchProductId = "tee-green" | "hoodie-green"

export type MerchProduct = {
  id: MerchProductId
  kind: MerchKind
  image: string
  width: number
  height: number
}

export const MERCH_PRODUCTS: readonly MerchProduct[] = [
  {
    id: "tee-green",
    kind: "tshirt",
    image: "/merch-tshirt.jpg",
    width: 1024,
    height: 1024,
  },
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
