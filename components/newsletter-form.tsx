"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function NewsletterForm() {
  const [email, setEmail] = useState("")
  const [note, setNote] = useState("")
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setNote("")
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = (await res.json()) as { error?: string; mode?: string }
      if (!res.ok) throw new Error(data.error || "No se pudo anotar el correo.")
      setEmail("")
      setNote(
        data.mode === "live"
          ? "Listo. Quedó en tu lista."
          : "Listo en este demo. Con NEWSLETTER_WEBHOOK_URL sale a tu lista.",
      )
    } catch (error) {
      setNote(error instanceof Error ? error.message : "No se pudo anotar el correo.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center rounded-full border border-bone/15 bg-black/60 p-1">
        <Input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Tu correo"
          aria-label="Correo"
          className="h-10 border-0 bg-transparent px-4 text-bone shadow-none focus-visible:ring-0"
        />
        <Button data-magnet type="submit" disabled={pending} className="h-10 rounded-full px-4 text-[11px] font-bold uppercase tracking-[0.14em] will-change-transform">
          {pending ? "..." : "Subscribe →"}
        </Button>
      </div>
      {note ? <p className="text-xs text-ash">{note}</p> : null}
    </form>
  )
}
