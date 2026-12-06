import type { Metadata } from "next"
import { Suspense } from "react"
import { AccountPanel } from "@/components/account-panel"
import { hasTebex } from "@/lib/tebex"

export const metadata: Metadata = { title: "Cuenta" }

export default function Page() {
  return (
    <main>
      <Suspense fallback={<div className="mx-auto max-w-2xl px-4 pt-36 pb-10 text-ash">Cargando cuenta…</div>}>
        <AccountPanel live={hasTebex()} />
      </Suspense>
    </main>
  )
}
