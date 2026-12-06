import { cookies } from "next/headers"
import { getCatalog } from "@/lib/catalog"
import { clampQty, roundMoney } from "@/lib/format"
import { storeConfig } from "@/store.config"
import {
  addPackage,
  applyTebexCoupon,
  authUrl,
  clientIp,
  createBasket,
  fetchBasket,
  hasTebex,
  originOf,
  removePackage,
  removeTebexCoupon,
  safeTebexUrl,
  ShopError,
  updatePackageQuantity,
  type TebexBasket,
} from "@/lib/tebex"
import type { CartLine, CartSnapshot, CheckoutResult, Product } from "@/lib/types"

const COOKIE = "nx_cart"

type Stored =
  | { mode: "mock"; lines: { id: string; qty: number }[]; coupons: string[] }
  | { mode: "tebex"; ident: string }

export { ShopError }

async function readStored(): Promise<Stored | null> {
  const jar = await cookies()
  const raw = jar.get(COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Stored
    if (parsed?.mode === "mock" && Array.isArray(parsed.lines)) {
      return { mode: "mock", lines: parsed.lines, coupons: parsed.coupons ?? [] }
    }
    if (parsed?.mode === "tebex" && typeof parsed.ident === "string") return parsed
  } catch {
    return null
  }
  return null
}

async function writeStored(value: Stored) {
  const jar = await cookies()
  jar.set(COOKIE, JSON.stringify(value), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    secure: process.env.NODE_ENV === "production",
  })
}

function empty(source: CartSnapshot["source"]): CartSnapshot {
  return {
    source,
    lines: [],
    currency: storeConfig.currency,
    subtotal: 0,
    tax: 0,
    discount: 0,
    total: 0,
    coupons: [],
  }
}

function lineFromProduct(product: Product, qty: number): CartLine {
  return {
    id: product.ident,
    slug: product.slug,
    name: product.name,
    price: product.price,
    qty: product.disableQuantity ? 1 : qty,
    image: product.image,
    category: product.categoryName,
    currency: product.currency,
    disableQuantity: product.disableQuantity,
  }
}

function mockSnapshot(
  stored: { lines: { id: string; qty: number }[]; coupons: string[] },
  products: Product[],
): CartSnapshot {
  const coupons = stored.coupons.map((code) => code.toUpperCase()).filter((code) => code === "SPIDER")
  const lines = stored.lines.flatMap((line) => {
    const product = products.find((item) => item.ident === line.id)
    if (!product) return []
    return [lineFromProduct(product, clampQty(line.qty))]
  })
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.price * line.qty, 0))
  const discount = coupons.length ? roundMoney(subtotal * 0.1) : 0
  return {
    source: "mock",
    lines,
    currency: lines[0]?.currency || storeConfig.currency,
    subtotal,
    tax: 0,
    discount,
    total: roundMoney(Math.max(0, subtotal - discount)),
    coupons,
  }
}

function basketSnapshot(basket: TebexBasket, products: Product[]): CartSnapshot {
  const lines: CartLine[] = basket.packages.map((pkg) => {
    const product = products.find((item) => item.numericId === pkg.id || item.ident === String(pkg.id))
    const unit = pkg.quantity ? pkg.price / pkg.quantity : pkg.price
    return {
      id: product?.ident || String(pkg.id),
      slug: product?.slug || "",
      name: product?.name || pkg.name,
      price: roundMoney(unit),
      qty: pkg.quantity,
      image: product?.image || pkg.image,
      category: product?.categoryName || "",
      currency: basket.currency,
      disableQuantity: product?.disableQuantity ?? false,
    }
  })
  const discount = roundMoney(
    Math.max(0, basket.base_price + basket.sales_tax - basket.total_price),
  )
  return {
    source: "tebex",
    lines,
    currency: basket.currency || storeConfig.currency,
    subtotal: roundMoney(basket.base_price),
    tax: roundMoney(basket.sales_tax),
    discount,
    total: roundMoney(basket.total_price),
    coupons: basket.coupons,
  }
}

async function tebexIdent(req?: Request) {
  const stored = await readStored()
  if (stored?.mode === "tebex") return stored.ident
  if (!req) throw new ShopError("El carrito todavía no existe.", 400)
  const basket = await createBasket(originOf(req), clientIp(req))
  await writeStored({ mode: "tebex", ident: basket.ident })
  return basket.ident
}

export async function getCart(): Promise<CartSnapshot> {
  const catalog = await getCatalog()
  if (!hasTebex()) {
    const stored = await readStored()
    const mock = stored?.mode === "mock" ? stored : { lines: [], coupons: [] }
    return mockSnapshot(mock, catalog.products)
  }
  const stored = await readStored()
  if (!stored || stored.mode !== "tebex") return empty("tebex")
  try {
    const basket = await fetchBasket(stored.ident)
    return basketSnapshot(basket, catalog.products)
  } catch (error) {
    if (error instanceof ShopError && error.status === 404) return empty("tebex")
    throw error
  }
}

export async function addToCart(id: string, qty: number, req: Request) {
  if (!/^[A-Za-z0-9:_-]{1,160}$/.test(id)) throw new ShopError("Paquete inválido.", 400)
  const catalog = await getCatalog()
  const product = catalog.products.find((item) => item.ident === id)
  if (!product) throw new ShopError("Ese paquete no está en la tienda.", 404)
  const amount = product.disableQuantity ? 1 : clampQty(qty || 1)

  if (!hasTebex()) {
    const stored = await readStored()
    const current = stored?.mode === "mock" ? stored : { mode: "mock" as const, lines: [], coupons: [] }
    const existing = current.lines.find((line) => line.id === id)
    if (existing) existing.qty = product.disableQuantity ? 1 : clampQty(existing.qty + amount)
    else current.lines.push({ id, qty: amount })
    await writeStored(current)
    return mockSnapshot(current, catalog.products)
  }

  const ident = await tebexIdent(req)
  const basket = await addPackage(ident, product.ident, amount)
  return basketSnapshot(basket, catalog.products)
}

export async function setCartQty(id: string, qty: number) {
  if (!/^[A-Za-z0-9:_-]{1,160}$/.test(id)) throw new ShopError("Paquete inválido.", 400)
  const catalog = await getCatalog()
  const amount = clampQty(qty)

  if (!hasTebex()) {
    const stored = await readStored()
    const current = stored?.mode === "mock" ? stored : { mode: "mock" as const, lines: [], coupons: [] }
    const existing = current.lines.find((line) => line.id === id)
    if (!existing) throw new ShopError("Ese paquete no está en el carrito.", 404)
    const product = catalog.products.find((item) => item.ident === id)
    existing.qty = product?.disableQuantity ? 1 : amount
    await writeStored(current)
    return mockSnapshot(current, catalog.products)
  }

  const ident = await tebexIdent()
  const basket = await updatePackageQuantity(ident, id, amount)
  return basketSnapshot(basket, catalog.products)
}

export async function removeFromCart(id: string) {
  if (!/^[A-Za-z0-9:_-]{1,160}$/.test(id)) throw new ShopError("Paquete inválido.", 400)
  const catalog = await getCatalog()
  if (!hasTebex()) {
    const stored = await readStored()
    const current = stored?.mode === "mock" ? stored : { mode: "mock" as const, lines: [], coupons: [] }
    current.lines = current.lines.filter((line) => line.id !== id)
    await writeStored(current)
    return mockSnapshot(current, catalog.products)
  }
  const ident = await tebexIdent()
  const basket = await removePackage(ident, id)
  return basketSnapshot(basket, catalog.products)
}

export async function applyCoupon(code: string) {
  const clean = code.trim().toUpperCase().slice(0, 40)
  if (!/^[A-Z0-9_-]{2,40}$/.test(clean)) throw new ShopError("Ese código no sirve.", 400)
  const catalog = await getCatalog()
  if (!hasTebex()) {
    if (clean !== "SPIDER") {
      throw new ShopError("That code is not in the sample store. Try SPIDER.", 400)
    }
    const stored = await readStored()
    const current = stored?.mode === "mock" ? stored : { mode: "mock" as const, lines: [], coupons: [] }
    current.coupons = ["SPIDER"]
    await writeStored(current)
    return mockSnapshot(current, catalog.products)
  }
  const ident = await tebexIdent()
  const basket = await applyTebexCoupon(ident, clean)
  return basketSnapshot(basket, catalog.products)
}

export async function clearCoupon(code: string) {
  const clean = code.trim().toUpperCase().slice(0, 40)
  const catalog = await getCatalog()
  if (!hasTebex()) {
    const stored = await readStored()
    const current = stored?.mode === "mock" ? stored : { mode: "mock" as const, lines: [], coupons: [] }
    current.coupons = []
    await writeStored(current)
    return mockSnapshot(current, catalog.products)
  }
  const ident = await tebexIdent()
  const basket = await removeTebexCoupon(ident, clean)
  return basketSnapshot(basket, catalog.products)
}

export async function beginCheckout(req: Request): Promise<CheckoutResult> {
  const cart = await getCart()
  if (!cart.lines.length) throw new ShopError("El carrito está vacío.", 400)

  if (!hasTebex()) {
    const orderId = `NX-${Math.floor(1000 + Math.random() * 9000)}`
    await writeStored({ mode: "mock", lines: [], coupons: [] })
    return {
      mode: "demo",
      url: `/gracias?modo=demo&orden=${orderId}`,
      orderId,
      total: cart.total,
      currency: cart.currency,
      lines: cart.lines,
    }
  }

  const ident = await tebexIdent(req)
  const basket = await fetchBasket(ident)
  if (!basket.username) {
    const url = await authUrl(ident, `${originOf(req)}/api/checkout/return`)
    if (url) return { mode: "tebex", url }
  }
  if (!basket.checkout) throw new ShopError("Tebex no entregó el enlace de pago.", 502)
  return { mode: "tebex", url: safeTebexUrl(basket.checkout) }
}

export async function checkoutReturnTarget() {
  const stored = await readStored()
  if (!stored || stored.mode !== "tebex") return "/carrito?aviso=auth"
  const basket = await fetchBasket(stored.ident)
  if (!basket.checkout) return "/carrito?aviso=auth"
  return safeTebexUrl(basket.checkout)
}

export async function getPlayerSession() {
  if (!hasTebex()) {
    return { live: false as const, username: null as string | null, ready: false }
  }
  const stored = await readStored()
  if (!stored || stored.mode !== "tebex") {
    return { live: true as const, username: null as string | null, ready: false }
  }
  try {
    const basket = await fetchBasket(stored.ident)
    return {
      live: true as const,
      username: basket.username,
      ready: Boolean(basket.username),
    }
  } catch {
    return { live: true as const, username: null as string | null, ready: false }
  }
}

/** Starts Tebex player login (FiveM). Returns the Ident URL to open. */
export async function beginLogin(req: Request) {
  if (!hasTebex()) {
    throw new ShopError("Conecta TEBEX_PUBLIC_TOKEN para que los clientes puedan entrar con FiveM.", 503)
  }
  const ident = await tebexIdent(req)
  const basket = await fetchBasket(ident)
  if (basket.username) {
    return { already: true as const, username: basket.username, url: null as string | null }
  }
  const url = await authUrl(ident, `${originOf(req)}/api/auth/return`)
  if (!url) {
    throw new ShopError(
      "Tebex no devolvió un enlace de login. En creator.tebex.io revisa que el webstore tenga login de FiveM activo.",
      502,
    )
  }
  return { already: false as const, username: null as string | null, url }
}
