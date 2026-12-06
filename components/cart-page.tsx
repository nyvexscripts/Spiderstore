"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CoverArt } from "@/components/cover-art"
import { useCart } from "@/components/providers"
import { money } from "@/lib/format"

export function CartPage({ aviso }: { aviso?: string }) {
  const cartApi = useCart()
  const cart = cartApi.cart

  return (
    <div className="mx-auto max-w-3xl px-4 pt-36 pb-8">
      <h1 className="font-display text-6xl text-bone">CARRITO</h1>
      {aviso ? (
        <p className="mt-4 rounded-2xl border border-gold/30 px-4 py-3 text-sm text-gold">
          Tebex pidió la cuenta y no devolvió el pago. Vuelve a intentarlo desde aquí.
        </p>
      ) : null}
      {!cart || cart.lines.length === 0 ? (
        <div className="mt-10">
          <p className="font-script text-2xl text-gold">Vacío</p>
          <p className="mt-2 text-ash">Cuando agregues un paquete, aparece aquí.</p>
          <Button nativeButton={false} render={<Link href="/fivem" />} className="mt-5 h-11 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em]">
            Enter FiveM
          </Button>
        </div>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-bone/10">
            {cart.lines.map((line) => (
              <li key={line.id} className="flex gap-4 py-4">
                <div className="size-20 overflow-hidden rounded-xl">
                  <CoverArt showLabel={false} product={{ name: line.name, categoryName: line.category, categorySlug: line.category.toLowerCase().replace(/\s+/g, "-"), image: line.image }} />
                </div>
                <div className="min-w-0 flex-1">
                  {line.slug ? (
                    <Link href={`/producto/${line.slug}`} className="font-medium hover:text-gold">
                      {line.name}
                    </Link>
                  ) : (
                    <p>{line.name}</p>
                  )}
                  <p className="text-sm text-ash">
                    {line.qty} × {money(line.price, line.currency)}
                  </p>
                </div>
                <button type="button" className="text-[11px] uppercase tracking-[0.14em] text-ash" onClick={() => cartApi.remove(line.id)}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between text-lg">
            <span>Total</span>
            <span>{money(cart.total, cart.currency)}</span>
          </div>
          <Button type="button" className="mt-5 h-12 rounded-full px-6 text-[12px] font-bold uppercase tracking-[0.16em]" disabled={cartApi.busy} onClick={() => void cartApi.checkout()}>
            {cart.source === "tebex" ? "Pagar con Tebex" : "Cerrar pedido de muestra"}
          </Button>
        </>
      )}
    </div>
  )
}
