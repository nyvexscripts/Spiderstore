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
    if (orden) {
      const orders = JSON.parse(localStorage.getItem("nx-orders") || "[]") as SavedOrder[]
      const found = orders.find((item) => item.id === orden)
      if (found) {
        setOrder(found)
        return
      }
    }
    const pending = localStorage.getItem("nx-pending")
    if (!pending) return
    setOrder(JSON.parse(pending) as SavedOrder)
    localStorage.removeItem("nx-pending")
  }, [orden])

  const demo = modo === "demo" || order?.demo

  return (
    <div className="mx-auto max-w-xl px-4 pt-36 pb-10 text-center">
      <p className="font-script text-3xl text-gold">{demo ? "Pedido de muestra" : "Pago completado"}</p>
      <h1 className="mt-2 font-display text-5xl text-bone md:text-6xl">{demo ? orden || "MUESTRA" : "Tu compra"}</h1>
      {order?.lines.length ? (
        <>
          <p className="mt-4 text-sm leading-6 text-ash">Esto es lo que pagaste:</p>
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
        </>
      ) : (
        <p className="mt-4 text-sm leading-6 text-ash">Tu pago ya quedó registrado.</p>
      )}
      <p className="mt-4 text-sm leading-6 text-ash">
        {demo
          ? "No se cobró nada. Esto es solo una muestra."
          : "La entrega la hace Tebex en el servidor, o con el archivo del paquete."}
      </p>
      <Button nativeButton={false} render={<Link href="/fivem" />} className="mt-8 h-11 rounded-full px-6 text-[11px] font-bold uppercase tracking-[0.14em]">
        Volver a la tienda
      </Button>
    </div>
  )
}
