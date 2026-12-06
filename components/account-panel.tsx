"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { money } from "@/lib/format"
import type { CartLine } from "@/lib/types"

type SavedOrder = {
  id: string
  at: string
  total: number
  currency: string
  lines: CartLine[]
  demo?: boolean
}

type Session = {
  live: boolean
  username: string | null
  ready: boolean
}

export function AccountPanel({ live }: { live: boolean }) {
  const search = useSearchParams()
  const [orders, setOrders] = useState<SavedOrder[]>([])
  const [session, setSession] = useState<Session>({ live, username: null, ready: false })
  const [loading, setLoading] = useState(live)
  const aviso = search.get("aviso")
  const ok = search.get("ok")

  useEffect(() => {
    setOrders(JSON.parse(localStorage.getItem("nx-orders") || "[]") as SavedOrder[])
  }, [])

  useEffect(() => {
    if (!live) {
      setLoading(false)
      return
    }
    let cancelled = false
    void fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data: Session) => {
        if (!cancelled) setSession(data)
      })
      .catch(() => {
        if (!cancelled) setSession({ live: true, username: null, ready: false })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [live, ok])

  return (
    <div className="mx-auto max-w-2xl px-4 pt-36 pb-10">
      <p className="font-script text-2xl text-gold">Cuenta</p>
      <h1 className="font-display text-6xl text-bone">INICIAR SESIÓN</h1>

      {aviso ? (
        <p className="mt-4 rounded-2xl border border-gold/30 bg-black/50 px-4 py-3 text-sm text-gold">
          {aviso === "auth" ? "El login de Tebex no terminó. Vuelve a intentarlo." : aviso}
        </p>
      ) : null}
      {ok && session.username ? (
        <p className="mt-4 rounded-2xl border border-gold/30 bg-black/50 px-4 py-3 text-sm text-gold">
          Entraste como <span className="text-bone">{session.username}</span>.
        </p>
      ) : null}

      <section className="mt-8 rounded-[28px] border border-gold/25 bg-black/40 p-5 md:p-7">
        {loading ? (
          <p className="text-sm text-ash">Comprobando sesión…</p>
        ) : !live ? (
          <>
            <p className="text-sm leading-6 text-bone/85">
              El login de clientes usa Tebex Ident (FiveM). Publica con <span className="text-gold">TEBEX_PUBLIC_TOKEN</span>{" "}
              para activarlo.
            </p>
            <Button nativeButton={false} render={<Link href="/conectar" />} className="mt-5 h-11 rounded-full bg-gold px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              Ver Conectar
            </Button>
          </>
        ) : session.username ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Sesión Tebex</p>
            <p className="mt-2 font-display text-4xl text-bone">{session.username}</p>
            <p className="mt-3 text-sm leading-6 text-ash">
              Ya puedes pagar. La entrega la hace Tebex a esta cuenta de FiveM.
            </p>
            <Button nativeButton={false} render={<Link href="/carrito" />} className="mt-5 h-11 rounded-full bg-gold px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              Ir al carrito
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm leading-6 text-bone/85">
              Entra con tu cuenta de <span className="text-gold">FiveM</span> a través de Tebex. Así el paquete se entrega a
              tu personaje.
            </p>
            <Button
              nativeButton={false}
              render={<a href="/api/auth/login" data-magnet />}
              className="mt-5 h-11 rounded-full bg-gold px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
            >
              Iniciar sesión con FiveM
            </Button>
          </>
        )}
      </section>

      <h2 className="mt-12 font-display text-4xl text-bone">PEDIDOS</h2>
      <p className="mt-3 text-sm leading-6 text-ash">
        {live
          ? "Con Tebex, el recibo y la entrega quedan en Tebex. Aquí solo se listan pedidos de muestra de este navegador."
          : "En la muestra, los pedidos se guardan en este navegador."}
      </p>
      {orders.length === 0 ? (
        <p className="mt-8 text-ash">Todavía no hay pedidos en este navegador.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl border border-bone/10 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <Link href={`/gracias?modo=demo&orden=${order.id}`} className="font-display text-2xl hover:text-gold">
                  {order.id}
                </Link>
                <span>{money(order.total, order.currency)}</span>
              </div>
              <p className="text-xs text-ash">
                {new Date(order.at).toLocaleString("es")} {order.demo ? "· muestra" : ""}
              </p>
              <p className="mt-2 text-sm text-bone/80">{order.lines.map((line) => line.name).join(", ")}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
