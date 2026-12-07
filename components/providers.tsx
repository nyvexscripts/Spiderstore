"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { CartSnapshot, CheckoutResult } from "@/lib/types"
import { CartSheet } from "@/components/cart-sheet"
import { LobbyFx } from "@/components/lobby-fx"
import { LobbySplash } from "@/components/lobby-splash"
import { readSoundPref, sfx } from "@/lib/sfx"

type CartContextValue = {
  cart: CartSnapshot | null
  busy: boolean
  toast: string | null
  open: boolean
  setOpen: (open: boolean) => void
  add: (id: string, qty?: number) => Promise<void>
  setQty: (id: string, qty: number) => Promise<void>
  remove: (id: string) => Promise<void>
  applyCoupon: (code: string) => Promise<void>
  removeCoupon: (code: string) => Promise<void>
  checkout: () => Promise<void>
  dismissToast: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const emptyCart: CartSnapshot = {
  source: "mock",
  lines: [],
  currency: "USD",
  subtotal: 0,
  tax: 0,
  discount: 0,
  total: 0,
  coupons: [],
}

async function send(body: Record<string, unknown>) {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = (await res.json()) as CartSnapshot & { error?: string }
  if (!res.ok) throw new Error(data.error || "No se pudo actualizar el carrito.")
  return data
}

export function Providers({
  children,
  source,
  warning,
}: {
  children: React.ReactNode
  source: "mock" | "tebex"
  warning: string | null
}) {
  const [cart, setCart] = useState<CartSnapshot | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  useEffect(() => {
    const preferred = readSoundPref()
    setSoundOn(preferred)
    sfx.setEnabled(preferred)
  }, [])

  const refresh = useCallback(async () => {
    const res = await fetch("/api/cart", { cache: "no-store" })
    if (!res.ok) return
    setCart((await res.json()) as CartSnapshot)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const run = useCallback(async (task: () => Promise<CartSnapshot>, note?: string) => {
    setBusy(true)
    try {
      const next = await task()
      setCart(next)
      if (note) setToast(note)
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Algo falló.")
    } finally {
      setBusy(false)
    }
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      busy,
      toast,
      open,
      setOpen,
      dismissToast: () => setToast(null),
      add: (id, qty = 1) => run(() => send({ action: "add", id, qty }), "Agregado al carrito"),
      setQty: (id, qty) => run(() => send({ action: "qty", id, qty })),
      remove: (id) => run(() => send({ action: "remove", id })),
      applyCoupon: (code) => run(() => send({ action: "coupon", code }), "Cupón aplicado"),
      removeCoupon: (code) => run(() => send({ action: "uncoupon", code })),
      checkout: async () => {
        setBusy(true)
        try {
          const res = await fetch("/api/checkout", { method: "POST" })
          const data = (await res.json()) as CheckoutResult & { error?: string }
          if (!res.ok) throw new Error(data.error || "No se pudo abrir el pago.")
          if (cart?.lines.length) {
            const record = {
              id: data.orderId || "PAGO",
              at: new Date().toISOString(),
              total: data.total ?? cart.total,
              currency: data.currency ?? cart.currency,
              lines: data.lines ?? cart.lines,
              demo: data.mode === "demo",
            }
            localStorage.setItem("nx-pending", JSON.stringify(record))
            if (data.mode === "demo" && data.orderId) {
              const previous = JSON.parse(localStorage.getItem("nx-orders") || "[]") as unknown[]
              previous.unshift(record)
              localStorage.setItem("nx-orders", JSON.stringify(previous.slice(0, 20)))
            }
          }
          window.location.href = data.url
        } catch (error) {
          setToast(error instanceof Error ? error.message : "No se pudo abrir el pago.")
          setBusy(false)
        }
      },
    }),
    [busy, cart, open, run, toast],
  )

  function toggleSound() {
    sfx.unlock()
    const next = !soundOn
    setSoundOn(next)
    sfx.setEnabled(next)
    if (next) sfx.play("door")
  }

  const count = cart?.lines.reduce((sum, line) => sum + line.qty, 0) ?? 0

  return (
    <CartContext.Provider value={value}>
      <SoundContext.Provider value={{ on: soundOn, toggle: toggleSound, count, setOpen }}>
        <LobbySplash />
        <LobbyFx soundOn={soundOn} />
        {children}
        <ModeBanner source={source} warning={warning} />
        <CartSheet />
        {toast ? (
          <div className="pointer-events-none fixed top-28 left-1/2 z-[80] -translate-x-1/2">
            <button
              type="button"
              onClick={() => {
                setToast(null)
                setOpen(true)
              }}
              className="pointer-events-auto rounded-full border border-gold/40 bg-black/90 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-bone shadow-[0_10px_40px_rgba(0,0,0,0.45)]"
            >
              {toast} · ver carrito
            </button>
          </div>
        ) : null}
      </SoundContext.Provider>
    </CartContext.Provider>
  )
}

const SoundContext = createContext<{
  on: boolean
  toggle: () => void
  count: number
  setOpen: (open: boolean) => void
} | null>(null)

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error("useCart fuera del provider")
  return value
}

export function useChrome() {
  const value = useContext(SoundContext)
  if (!value) throw new Error("useChrome fuera del provider")
  return value
}

function ModeBanner({ source, warning }: { source: "mock" | "tebex"; warning: string | null }) {
  const [hidden, setHidden] = useState(false)
  if (hidden || (source === "tebex" && !warning)) return null
  return (
    <div className="pointer-events-none fixed top-20 right-3 z-30 max-w-xs rounded-2xl border border-gold/30 bg-black/80 px-3 py-2 text-left backdrop-blur md:right-5">
      <p className="pointer-events-auto text-[10px] font-semibold tracking-[0.12em] text-gold uppercase">
        {warning
          ? warning
          : "Preview sin token. Confirma Publish: con TEBEX_PUBLIC_TOKEN la tienda carga tus paquetes de Tebex."}
        <button type="button" className="ml-2 text-bone/70 normal-case tracking-normal" onClick={() => setHidden(true)}>
          Close
        </button>
      </p>
    </div>
  )
}

export { emptyCart }
