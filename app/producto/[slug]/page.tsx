import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CoverArt } from "@/components/cover-art"
import { BuyBox } from "@/components/buy-box"
import { getCatalog } from "@/lib/catalog"
import { money } from "@/lib/format"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const catalog = await getCatalog()
  const product = catalog.products.find((item) => item.slug === slug)
  return { title: product?.name ?? "Paquete", description: product?.description }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const catalog = await getCatalog()
  const product = catalog.products.find((item) => item.slug === slug)
  if (!product) notFound()
  const related = catalog.products
    .filter((item) => item.categorySlug === product.categorySlug && item.slug !== product.slug)
    .slice(0, 4)
  const back = `/fivem/${product.categorySlug}`

  return (
    <main className="mx-auto max-w-6xl px-4 pt-36 pb-10">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ash">
        <Link href={back} className="hover:text-bone">
          {product.categoryName}
        </Link>
      </p>
      <div className="mt-4 grid items-start gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-[28px] border border-bone/10">
          <CoverArt product={product} />
        </div>
        <div>
          {product.badge ? (
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">{product.badge}</p>
          ) : null}
          <h1 className="font-display text-5xl uppercase leading-none text-bone md:text-7xl">{product.name}</h1>
          <p className="mt-4 text-2xl">{money(product.price, product.currency)}</p>
          <p className="mt-2 text-sm text-ash">
            {catalog.source === "tebex"
              ? "El pago lo procesa Tebex con los métodos que actives en tu panel. La entrega sale por el servidor o por el archivo del paquete."
              : "Modo muestra: este botón no cobra. Con el token de Tebex, manda al checkout real."}
          </p>
          {product.subscription ? <p className="mt-2 text-sm text-gold">Suscripción. Se renueva según lo configures en Tebex.</p> : null}
          <BuyBox ident={product.ident} disableQuantity={product.disableQuantity} />
          <p className="mt-6 max-w-xl text-sm leading-7 whitespace-pre-line text-bone/85">{product.description}</p>
          <p className="mt-4 text-xs text-ash">Archivo digital. No es un producto físico.</p>
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="font-display text-4xl text-bone">TAMBIÉN EN {product.categoryName}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((item) => (
              <li key={item.ident}>
                <Link href={`/producto/${item.slug}`} className="block overflow-hidden rounded-2xl border border-bone/10">
                  <div className="aspect-square">
                    <CoverArt product={item} />
                  </div>
                  <p className="px-3 py-3 text-sm">{item.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  )
}
