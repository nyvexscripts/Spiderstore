export type World = "fivem"

export type Product = {
  ident: string
  numericId: number | null
  slug: string
  name: string
  description: string
  price: number
  currency: string
  image: string | null
  categorySlug: string
  categoryName: string
  world: World
  order: number
  createdAt: string | null
  disableQuantity: boolean
  subscription: boolean
  tags: string[]
  badge: string | null
}

export type Category = {
  id: string
  slug: string
  name: string
  description: string
  world: World
  order: number
  image: string | null
}

export type Catalog = {
  source: "mock" | "tebex"
  warning: string | null
  categories: Category[]
  products: Product[]
}

export type CartLine = {
  id: string
  slug: string
  name: string
  price: number
  qty: number
  image: string | null
  category: string
  currency: string
  disableQuantity: boolean
}

export type CartSnapshot = {
  source: "mock" | "tebex"
  lines: CartLine[]
  currency: string
  subtotal: number
  tax: number
  discount: number
  total: number
  coupons: string[]
}

export type CheckoutResult = {
  mode: "demo" | "tebex"
  url: string
  orderId?: string
  total?: number
  currency?: string
  lines?: CartLine[]
}
