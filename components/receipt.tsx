"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { money } from "@/lib/format"
import type { CartLine } from "@/lib/types"

type SavedOrder = {
  id: string
  at: string
  total: number
  currency: string
  lines: CartLine[]
  demo: boolean
}

export function Receipt({ modo, orden }: { modo?: string; orden?: string }) {
  const [order, setOrder] = useState<SavedOrder | null>(null)

  useEffect(() => {
    if (!orden) return
    const orders = JSON.parse(localStorage.getItem("nx-orders") || "[]") as SavedOrder[]
    setOrder(orders.find((item) => item.id === orden) ?? null)
  }, [orden])

  const demo = modo === "demo"

  return (
    <div className="mx-auto max-w-xl px-4 pt-36 pb-10 text-center">
      <p className="font-script text-3xl text-gold">{demo ? "Pedido de muestra" : "Pago enviado"}</p>
      <h1 className="mt-2 font-display text-6xl text-bone">{orden || "LISTO"}</h1>
      {demo ? (
        <p className="mt-4 text-sm leading-6 text-ash">
          No se cobró nada. Cuando pongas el token de Tebex, este mismo botón abre el checkout real y la entrega la hace Tebex.
        </p>
      ) : (
        <p className="mt-4 text-sm leading-6 text-ash">
          Si acabas de pagar, el recibo y la entrega viven en Tebex: comando en el servidor, o el archivo que configuraste en el paquete.
        </p>
      )}
      {order ? (
        <ul className="mt-6 space-y-2 text-left text-sm">
          {order.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3 border-b border-bone/10 py-2">
              <span>
                {line.qty} × {line.name}
              </span>
              <span>{money(line.price * line.qty, line.currency)}</span>
            </li>
          ))}
          <li className="flex justify-between pt-2 font-semibold">
            <span>Total</span>
            <span>{money(order.total, order.currency)}</span>
          </li>
        </ul>
      ) : null}
      <Button nativeButton={false} render={<Link href="/fivem" />} className="mt-8 h-11 rounded-full px-6 text-[11px] font-bold uppercase tracking-[0.14em]">
        Back to shop
      </Button>
    </div>
  )
}
