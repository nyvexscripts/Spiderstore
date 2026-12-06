"use client"

import { Button } from "@/components/ui/button"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 pt-36 text-center">
      <div>
        <p className="font-script text-3xl text-gold">Se trabó</p>
        <h1 className="font-display text-6xl text-bone">ALGO FALLÓ</h1>
        <Button type="button" onClick={reset} className="mt-6 h-11 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em]">
          Reintentar
        </Button>
      </div>
    </main>
  )
}
