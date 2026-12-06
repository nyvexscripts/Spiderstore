"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/components/providers"

export function BuyBox({ ident, disableQuantity }: { ident: string; disableQuantity: boolean }) {
  const { add, busy } = useCart()
  const [qty, setQty] = useState(1)

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      {disableQuantity ? null : (
        <div className="flex items-center gap-2">
          <button type="button" className="size-10 rounded-full border border-bone/20" onClick={() => setQty((value) => Math.max(1, value - 1))} aria-label="Menos">
            −
          </button>
          <span className="w-6 text-center">{qty}</span>
          <button type="button" className="size-10 rounded-full border border-bone/20" onClick={() => setQty((value) => Math.min(20, value + 1))} aria-label="Más">
            +
          </button>
        </div>
      )}
      <Button
        type="button"
        disabled={busy}
        onClick={() => void add(ident, qty)}
        className="h-12 min-w-48 rounded-full px-6 text-[12px] font-bold uppercase tracking-[0.16em]"
      >
        Agregar al carrito
      </Button>
    </div>
  )
}
