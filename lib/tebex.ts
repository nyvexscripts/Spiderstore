import { storeConfig } from "@/store.config"
import { plainText, slugify } from "@/lib/format"
import type { Catalog, Category, Product, World } from "@/lib/types"

const HEAD = "https://headless.tebex.io/api"

export class ShopError extends Error {
  status: number

  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

export function hasTebex() {
  return Boolean(process.env.TEBEX_PUBLIC_TOKEN?.trim())
}

function publicToken() {
  const token = process.env.TEBEX_PUBLIC_TOKEN?.trim() ?? ""
  if (!/^[A-Za-z0-9_-]{6,200}$/.test(token)) {
    throw new ShopError("El token público de Tebex no es válido.", 500)
  }
  return token
}

export function assertBasketIdent(ident: string) {
  if (!/^[A-Za-z0-9_-]{6,200}$/.test(ident)) {
    throw new ShopError("El carrito de Tebex no es válido.", 400)
  }
}

function messageFrom(body: unknown, fallback: string) {
  if (!body || typeof body !== "object") return fallback
  const record = body as Record<string, unknown>
  const detail = record.detail ?? record.message ?? record.title
  if (typeof detail === "string" && detail.trim()) return detail.slice(0, 300)
  return fallback
}

async function readJson(res: Response) {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return { detail: text.slice(0, 300) }
  }
}

async function tebex(url: string, init?: RequestInit, withSecret = false) {
  const headers = new Headers(init?.headers)
  headers.set("accept", "application/json")
  if (init?.body) headers.set("content-type", "application/json")
  const secret = process.env.TEBEX_PRIVATE_KEY?.trim()
  if (withSecret && secret) {
    headers.set("authorization", `Basic ${Buffer.from(`${secret}:`).toString("base64")}`)
  }
  const res = await fetch(url, { ...init, headers, cache: "no-store" })
  const body = await readJson(res)
  if (!res.ok) {
    throw new ShopError(messageFrom(body, "Tebex rechazó la solicitud."), res.status)
  }
  return body
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function dataOf(body: unknown) {
  const record = asRecord(body)
  if (!record) return body
  return record.data ?? body
}

function worldFor(slug: string, name: string): World {
  const forced = storeConfig.categoryWorlds[slug]
  if (forced) return forced
  void name
  return "fivem"
}

function stringField(record: Record<string, unknown>, key: string) {
  const value = record[key]
  return typeof value === "string" ? value : ""
}

function numberField(record: Record<string, unknown>, key: string) {
  const value = record[key]
  return typeof value === "number" ? value : Number(value) || 0
}

function packageImage(pkg: Record<string, unknown>) {
  const media = Array.isArray(pkg.media) ? pkg.media : []
  const primary = media
    .map((entry) => asRecord(entry))
    .find((entry) => entry && (entry.primary === true || entry.type === "image"))
  return stringField(pkg, "image") || (primary ? stringField(primary, "url") : "") || null
}

function pushPackage(
  pkg: Record<string, unknown>,
  products: Product[],
  usedSlugs: Set<string>,
  categorySlug: string,
  categoryName: string,
) {
  const expires = stringField(pkg, "expiration_date")
  if (expires && new Date(expires).getTime() < Date.now()) return
  const productName = stringField(pkg, "name") || "Paquete"
  const baseSlug = stringField(pkg, "slug") || slugify(productName)
  let productSlug = baseSlug
  if (usedSlugs.has(productSlug)) productSlug = `${baseSlug}-${pkg.id ?? products.length}`
  usedSlugs.add(productSlug)
  const world = worldFor(categorySlug, categoryName)
  const ident = stringField(pkg, "ident") || String(pkg.id ?? productSlug)
  products.push({
    ident,
    numericId: typeof pkg.id === "number" ? pkg.id : Number(pkg.id) || null,
    slug: productSlug,
    name: productName,
    description:
      plainText(stringField(pkg, "description")) ||
      "Paquete digital. Tebex confirma la entrega cuando el pago cierra.",
    price: numberField(pkg, "total_price") || numberField(pkg, "base_price"),
    currency: stringField(pkg, "currency") || storeConfig.currency,
    image: packageImage(pkg),
    categorySlug,
    categoryName,
    world,
    order: numberField(pkg, "order"),
    createdAt: stringField(pkg, "created_at") || null,
    disableQuantity: pkg.disable_quantity === true || stringField(pkg, "type") === "subscription",
    subscription: stringField(pkg, "type") === "subscription",
    tags: [],
    badge: null,
  })
}

export async function loadTebexCatalog(): Promise<Catalog> {
  const token = publicToken()
  const [categoriesBody, packagesBody] = await Promise.all([
    tebex(`${HEAD}/accounts/${token}/categories?includePackages=1`),
    tebex(`${HEAD}/accounts/${token}/packages`),
  ])

  const categoryRows = dataOf(categoriesBody)
  const packageRows = dataOf(packagesBody)
  if (!Array.isArray(categoryRows) && !Array.isArray(packageRows)) {
    throw new ShopError("Tebex no devolvió categorías ni paquetes.", 502)
  }

  const categories: Category[] = []
  const products: Product[] = []
  const usedSlugs = new Set<string>()
  const seenIdents = new Set<string>()
  const categoryById = new Map<string, { slug: string; name: string }>()

  if (Array.isArray(categoryRows)) {
    for (const row of categoryRows) {
      const category = asRecord(row)
      if (!category) continue
      // Dynamic categories need a basket; skip empty shells.
      if (category.dynamic === true) continue
      const name = stringField(category, "name") || "Categoría"
      const slug = stringField(category, "slug") || slugify(name)
      const world = worldFor(slug, name)
      const id = String(category.id ?? slug)
      categoryById.set(id, { slug, name })
      categories.push({
        id,
        slug,
        name,
        description: plainText(stringField(category, "description")),
        world,
        order: numberField(category, "order"),
        image: stringField(category, "image_url") || null,
      })

      const packages = Array.isArray(category.packages) ? category.packages : []
      for (const item of packages) {
        const pkg = asRecord(item)
        if (!pkg) continue
        const ident = stringField(pkg, "ident") || String(pkg.id ?? "")
        if (ident && seenIdents.has(ident)) continue
        if (ident) seenIdents.add(ident)
        pushPackage(pkg, products, usedSlugs, slug, name)
      }
    }
  }

  // /packages returns every public package even if a category nesting is odd.
  if (Array.isArray(packageRows)) {
    for (const item of packageRows) {
      const pkg = asRecord(item)
      if (!pkg) continue
      const ident = stringField(pkg, "ident") || String(pkg.id ?? "")
      if (ident && seenIdents.has(ident)) continue
      if (ident) seenIdents.add(ident)

      const nested = asRecord(pkg.category)
      const categoryId = nested ? String(nested.id ?? "") : ""
      const fromMap = categoryId ? categoryById.get(categoryId) : undefined
      const categoryName =
        fromMap?.name ||
        (nested ? stringField(nested, "name") : "") ||
        "PACKAGES"
      const categorySlug = fromMap?.slug || slugify(categoryName) || "packages"
      const world = worldFor(categorySlug, categoryName)

      if (!categories.some((entry) => entry.slug === categorySlug)) {
        categories.push({
          id: categoryId || categorySlug,
          slug: categorySlug,
          name: categoryName,
          description: "",
          world,
          order: categories.length + 1,
          image: null,
        })
        categoryById.set(categoryId || categorySlug, { slug: categorySlug, name: categoryName })
      }

      pushPackage(pkg, products, usedSlugs, categorySlug, categoryName)
    }
  }

  categories.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
  products.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))

  return {
    source: "tebex",
    warning: products.length
      ? null
      : "Tebex respondió, pero no hay paquetes públicos. En creator.tebex.io: cada package debe estar Enabled, en una categoría, y Headless activo.",
    categories,
    products,
  }
}

export type TebexBasket = {
  ident: string
  username: string | null
  base_price: number
  sales_tax: number
  total_price: number
  currency: string
  coupons: string[]
  packages: {
    id: number
    name: string
    image: string | null
    quantity: number
    price: number
  }[]
  checkout: string | null
}

function parseBasket(body: unknown): TebexBasket {
  const data = asRecord(dataOf(body))
  if (!data || typeof data.ident !== "string") {
    throw new ShopError("Tebex no devolvió el carrito.", 502)
  }
  const links = asRecord(data.links)
  const coupons = Array.isArray(data.coupons)
    ? data.coupons
        .map((entry) => asRecord(entry))
        .map((entry) => (entry ? stringField(entry, "code") : ""))
        .filter(Boolean)
    : []
  const packages = Array.isArray(data.packages)
    ? data.packages.flatMap((entry) => {
        const pkg = asRecord(entry)
        if (!pkg) return []
        const inside = asRecord(pkg.in_basket)
        const quantity = inside ? numberField(inside, "quantity") : 1
        if (!quantity) return []
        return [
          {
            id: numberField(pkg, "id"),
            name: stringField(pkg, "name") || "Paquete",
            image: stringField(pkg, "image") || null,
            quantity,
            price: inside ? numberField(inside, "price") : 0,
          },
        ]
      })
    : []

  return {
    ident: data.ident,
    username: stringField(data, "username") || null,
    base_price: numberField(data, "base_price"),
    sales_tax: numberField(data, "sales_tax"),
    total_price: numberField(data, "total_price"),
    currency: stringField(data, "currency") || storeConfig.currency,
    coupons,
    packages,
    checkout: links ? stringField(links, "checkout") || null : null,
  }
}

export function clientIp(req: Request) {
  const raw =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    ""
  if (!raw || raw.length > 64 || !/^[0-9a-fA-F:.]+$/.test(raw)) return undefined
  return raw
}

/** Origen público de la tienda (Tebex return / checkout). En Vercel usa SITE_URL o el host del request. */
export function originOf(req: Request) {
  const configured =
    process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) {
    try {
      return new URL(configured).origin
    } catch {
      /* fall through */
    }
  }
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host")
  const proto = req.headers.get("x-forwarded-proto") ?? "https"
  if (host && !host.includes(" ") && !host.includes("/")) {
    return `${proto.split(",")[0]!.trim()}://${host.split(",")[0]!.trim()}`
  }
  const vercel = process.env.VERCEL_URL?.trim()
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "")}`
  return new URL(req.url).origin
}

export async function createBasket(origin: string, ip?: string) {
  const token = publicToken()
  const payload: Record<string, unknown> = {
    complete_url: `${origin}/gracias`,
    cancel_url: `${origin}/carrito`,
    complete_auto_redirect: true,
    custom: { source: "spider-store" },
  }
  const secret = Boolean(process.env.TEBEX_PRIVATE_KEY?.trim())
  if (ip && secret) payload.ip_address = ip

  try {
    const body = await tebex(`${HEAD}/accounts/${token}/baskets`, {
      method: "POST",
      body: JSON.stringify(payload),
    }, secret && Boolean(ip))
    return parseBasket(body)
  } catch (error) {
    if (!payload.ip_address) throw error
    delete payload.ip_address
    const body = await tebex(`${HEAD}/accounts/${token}/baskets`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
    return parseBasket(body)
  }
}

export async function fetchBasket(ident: string) {
  assertBasketIdent(ident)
  const token = publicToken()
  const body = await tebex(`${HEAD}/accounts/${token}/baskets/${ident}`)
  return parseBasket(body)
}

export async function addPackage(ident: string, packageId: string, quantity: number) {
  assertBasketIdent(ident)
  const body = await tebex(`${HEAD}/baskets/${ident}/packages`, {
    method: "POST",
    body: JSON.stringify({ package_id: packageId, quantity }),
  })
  return parseBasket(body)
}

export async function removePackage(ident: string, packageId: string) {
  assertBasketIdent(ident)
  const body = await tebex(`${HEAD}/baskets/${ident}/packages/remove`, {
    method: "POST",
    body: JSON.stringify({ package_id: packageId }),
  })
  return parseBasket(body)
}

export async function updatePackageQuantity(ident: string, packageId: string, quantity: number) {
  assertBasketIdent(ident)
  try {
    const body = await tebex(`${HEAD}/baskets/${ident}/packages/${encodeURIComponent(packageId)}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    })
    return parseBasket(body)
  } catch (error) {
    if (error instanceof ShopError && /author|login|unauthor|logged/i.test(error.message)) {
      throw new ShopError(
        "Tebex pide la cuenta del jugador antes de cambiar cantidades. Sigue al pago y entra allá.",
        401,
      )
    }
    throw error
  }
}

export async function applyTebexCoupon(ident: string, code: string) {
  assertBasketIdent(ident)
  const token = publicToken()
  await tebex(`${HEAD}/accounts/${token}/baskets/${ident}/coupons`, {
    method: "POST",
    body: JSON.stringify({ coupon_code: code }),
  })
  return fetchBasket(ident)
}

export async function removeTebexCoupon(ident: string, code: string) {
  assertBasketIdent(ident)
  const token = publicToken()
  await tebex(`${HEAD}/accounts/${token}/baskets/${ident}/coupons/remove`, {
    method: "POST",
    body: JSON.stringify({ coupon_code: code }),
  })
  return fetchBasket(ident)
}

export function safeTebexUrl(url: string) {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new ShopError("El enlace de pago no es válido.", 502)
  }
  const host = parsed.hostname
  const allowed = host === "tebex.io" || host.endsWith(".tebex.io")
  if (parsed.protocol !== "https:" || !allowed) {
    throw new ShopError("El enlace de pago no pertenece a Tebex.", 502)
  }
  return parsed.toString()
}

export async function authUrl(ident: string, returnUrl: string) {
  assertBasketIdent(ident)
  const token = publicToken()
  try {
    const body = await tebex(
      `${HEAD}/accounts/${token}/baskets/${ident}/auth?returnUrl=${encodeURIComponent(returnUrl)}`,
    )
    const rows = Array.isArray(body)
      ? body
      : Array.isArray(asRecord(body)?.data)
        ? (asRecord(body)?.data as unknown[])
        : []
    let fallback: string | null = null
    for (const row of rows) {
      const record = asRecord(row)
      if (!record) continue
      const url = stringField(record, "url")
      if (!url) continue
      const name = stringField(record, "name").toLowerCase()
      const safe = safeTebexUrl(url)
      if (name.includes("fivem")) return safe
      if (!fallback) fallback = safe
    }
    return fallback
  } catch (error) {
    if (error instanceof ShopError && error.status < 500) return null
    throw error
  }
  return null
}
