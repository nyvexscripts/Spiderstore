"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { CoverArt } from "@/components/cover-art"
import { useCart } from "@/components/providers"
import { money } from "@/lib/format"

export function CartSheet() {
  const cartApi = useCart()
  const cart = cartApi.cart
  const [code, setCode] = useState("")

  return (
    <Sheet open={cartApi.open} onOpenChange={cartApi.setOpen}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-[440px]">
        <SheetHeader className="border-b border-bone/10 px-5 py-5">
          <SheetTitle className="font-display text-3xl tracking-wide text-bone">TU CARRITO</SheetTitle>
          <SheetDescription className="text-ash">
            {cart?.source === "tebex"
              ? "El pago lo cobra Tebex. Esta página no ve la tarjeta."
              : "Sample mode. No charge. Code SPIDER is 10% off."}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!cart || cart.lines.length === 0 ? (
            <div className="grid min-h-48 place-items-center text-center">
              <div>
                <p className="font-script text-xl text-gold">Vacío</p>
                <p className="mt-2 text-sm text-ash">Todavía no hay paquetes aquí.</p>
                <Button
                  nativeButton={false}
                  render={<Link href="/fivem" />}
                  className="mt-4 h-10 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  onClick={() => cartApi.setOpen(false)}
                >
                  Seguir mirando
                </Button>
              </div>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.lines.map((line) => (
                <li key={line.id} className="flex gap-3">
                  <Link href={line.slug ? `/producto/${line.slug}` : "/carrito"} className="size-20 shrink-0 overflow-hidden rounded-xl" onClick={() => cartApi.setOpen(false)}>
                    <CoverArt showLabel={false} product={{ name: line.name, categoryName: line.category, categorySlug: line.category.toLowerCase().replace(/\s+/g, "-"), image: line.image }} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{line.name}</p>
                    <p className="text-xs text-ash">{money(line.price, line.currency)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      {line.disableQuantity ? (
                        <span className="text-xs text-ash">Cantidad 1</span>
                      ) : (
                        <>
                          <button type="button" className="size-7 rounded-full border border-bone/20" onClick={() => cartApi.setQty(line.id, line.qty - 1)} disabled={line.qty <= 1 || cartApi.busy} aria-label="Quitar uno">
                            −
                          </button>
                          <span className="w-5 text-center text-sm">{line.qty}</span>
                          <button type="button" className="size-7 rounded-full border border-bone/20" onClick={() => cartApi.setQty(line.id, line.qty + 1)} disabled={cartApi.busy} aria-label="Sumar uno">
                            +
                          </button>
                        </>
                      )}
                      <button type="button" className="ml-auto text-[11px] uppercase tracking-[0.14em] text-ash hover:text-bone" onClick={() => cartApi.remove(line.id)}>
                        Quitar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-bone/10 px-5 py-4">
          <form
            className="mb-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (code.trim()) void cartApi.applyCoupon(code)
            }}
          >
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Cupón"
              aria-label="Cupón"
              className="h-10 rounded-full border-bone/20 bg-black/40 px-4"
            />
            <Button type="submit" variant="outline" className="h-10 rounded-full px-4 text-[11px] font-bold uppercase tracking-[0.14em]" disabled={cartApi.busy}>
              Aplicar
            </Button>
          </form>
          {cart?.coupons.length ? (
            <p className="mb-3 text-xs text-gold">
              {cart.coupons.join(", ")}{" "}
              <button type="button" className="text-ash underline" onClick={() => cartApi.removeCoupon(cart.coupons[0])}>
                quitar
              </button>
            </p>
          ) : null}
          <div className="space-y-1 text-sm text-ash">
            <Row label="Subtotal" value={money(cart?.subtotal ?? 0, cart?.currency)} />
            {cart && cart.tax > 0 ? <Row label="Impuesto" value={money(cart.tax, cart.currency)} /> : null}
            {cart && cart.discount > 0 ? <Row label="Descuento" value={`−${money(cart.discount, cart.currency)}`} /> : null}
            <div className="flex items-center justify-between pt-2 text-base text-bone">
              <span>Total</span>
              <span className="font-semibold">{money(cart?.total ?? 0, cart?.currency)}</span>
            </div>
          </div>
          <Button
            type="button"
            className="mt-4 h-12 w-full rounded-full text-[12px] font-bold uppercase tracking-[0.16em]"
            disabled={cartApi.busy || !cart?.lines.length}
            onClick={() => void cartApi.checkout()}
          >
            {cart?.source === "tebex" ? "Pagar con Tebex" : "Cerrar pedido de muestra"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
