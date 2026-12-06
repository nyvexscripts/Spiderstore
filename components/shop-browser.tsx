"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { CoverArt } from "@/components/cover-art"
import { useCart } from "@/components/providers"
import { money } from "@/lib/format"
import type { Category, Product } from "@/lib/types"
import { cn } from "cn"

export function ShopBrowser({
  kicker,
  title,
  lede,
  products,
  categories = [],
  activeCategory,
  categoryBase,
}: {
  kicker: string
  title: string
  lede: string
  products: Product[]
  categories?: Category[]
  activeCategory?: string
  categoryBase?: string
}) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState("featured")
  const [visible, setVisible] = useState(12)
  const [quick, setQuick] = useState<Product | null>(null)
  const { add, busy } = useCart()

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = products.filter((product) => {
      if (!needle) return true
      return `${product.name} ${product.categoryName} ${product.description}`.toLowerCase().includes(needle)
    })
    const copy = [...filtered]
    if (sort === "price-asc") copy.sort((a, b) => a.price - b.price)
    else if (sort === "price-desc") copy.sort((a, b) => b.price - a.price)
    else if (sort === "name") copy.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === "newest") {
      copy.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    } else copy.sort((a, b) => a.order - b.order)
    return copy
  }, [products, query, sort])

  return (
    <div>
      <header className="mx-auto max-w-6xl px-4 pt-8">
        <p className="font-script text-2xl text-gold">{kicker}</p>
        <h1 className="font-display text-6xl uppercase leading-none text-bone md:text-8xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm text-ash md:text-base">{lede}</p>
      </header>

      {categories.length > 0 && categoryBase ? (
        <div className="mx-auto mt-6 flex max-w-6xl gap-2 overflow-x-auto px-4 pb-1">
          <Link
            href={categoryBase}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]",
              !activeCategory ? "border-gold bg-gold text-black" : "border-bone/15 text-bone/80",
            )}
          >
            Todo
          </Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`${categoryBase}/${category.slug}`}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]",
                activeCategory === category.slug ? "border-gold bg-gold text-black" : "border-bone/15 text-bone/80",
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mx-auto mt-5 flex max-w-6xl flex-col gap-3 px-4 sm:flex-row">
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setVisible(12)
          }}
          placeholder="Buscar"
          aria-label="Buscar paquetes"
          className="h-11 rounded-full border-bone/15 bg-black/40 px-4"
        />
        <label className="sr-only" htmlFor="orden">
          Orden
        </label>
        <select
          id="orden"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="h-11 rounded-full border border-bone/15 bg-black/40 px-4 text-sm text-bone"
        >
          <option value="featured">Destacados</option>
          <option value="newest">Nuevos</option>
          <option value="price-asc">Precio menor</option>
          <option value="price-desc">Precio mayor</option>
          <option value="name">Nombre</option>
        </select>
      </div>

      {shown.length === 0 ? (
        <p className="mx-auto max-w-6xl px-4 py-16 text-ash">
          {products.length === 0
            ? "Sin paquetes aquí todavía. Confirma Publish con TEBEX_PUBLIC_TOKEN, y en Tebex deja cada package Enabled y dentro de una categoría."
            : "Nada con ese nombre en esta puerta."}
        </p>
      ) : (
        <ul className="mx-auto mt-6 grid max-w-6xl grid-cols-2 gap-3 px-4 md:grid-cols-3 xl:grid-cols-4">
          {shown.slice(0, visible).map((product) => (
            <li key={product.ident} className="group">
              <article className="overflow-hidden rounded-2xl border border-bone/10 bg-black/30">
                <div className="relative aspect-square">
                  <Link href={`/producto/${product.slug}`} className="block h-full">
                    <CoverArt product={product} />
                  </Link>
                  {product.badge ? (
                    <span className="absolute top-2 left-2 rounded-full bg-gold px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-black">
                      {product.badge}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setQuick(product)}
                    className="absolute inset-x-3 bottom-3 hidden rounded-full bg-bone/95 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-black group-hover:block"
                  >
                    Vista rápida
                  </button>
                </div>
                <div className="space-y-1 px-3 py-3">
                  <Link href={`/producto/${product.slug}`} className="line-clamp-2 text-sm font-medium hover:text-gold">
                    {product.name}
                  </Link>
                  <p className="text-sm text-ash">{money(product.price, product.currency)}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {visible < shown.length ? (
        <div className="mt-8 flex justify-center">
          <Button type="button" variant="outline" className="h-11 rounded-full px-6 text-[11px] font-bold uppercase tracking-[0.16em]" onClick={() => setVisible((count) => count + 12)}>
            Cargar más
          </Button>
        </div>
      ) : null}

      <Dialog open={Boolean(quick)} onOpenChange={(next) => !next && setQuick(null)}>
        <DialogContent className="sm:max-w-3xl">
          {quick ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="aspect-square overflow-hidden rounded-xl">
                <CoverArt product={quick} />
              </div>
              <DialogHeader className="items-start text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">{quick.categoryName}</p>
                <DialogTitle className="font-display text-4xl text-bone">{quick.name}</DialogTitle>
                <DialogDescription className="text-base text-bone">{money(quick.price, quick.currency)}</DialogDescription>
                <p className="text-sm leading-6 text-ash">{quick.description}</p>
                <div className="mt-3 flex gap-2">
                  <Button type="button" className="h-11 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em]" disabled={busy} onClick={() => void add(quick.ident, 1)}>
                    Agregar
                  </Button>
                  <Button nativeButton={false} render={<Link href={`/producto/${quick.slug}`} />} variant="outline" className="h-11 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em]">
                    Ver ficha
                  </Button>
                </div>
              </DialogHeader>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
