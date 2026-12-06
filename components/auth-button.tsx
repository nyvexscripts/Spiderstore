"use client"

import { useEffect, useState } from "react"
import { UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

type Session = {
  live: boolean
  username: string | null
  ready: boolean
}

export function AuthButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data: Session) => {
        if (!cancelled) setSession(data)
      })
      .catch(() => {
        if (!cancelled) setSession({ live: false, username: null, ready: false })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const label = session?.username ? session.username : "Iniciar sesión"
  const href = session?.username ? "/cuenta" : "/api/auth/login"

  if (compact) {
    return (
      <Button
        nativeButton={false}
        render={<a href={href} data-magnet />}
        size="icon"
        variant="outline"
        className={cn("size-10 rounded-full border-bone/25 bg-black/30 will-change-transform", className)}
        aria-label={label}
      >
        <UserRound />
      </Button>
    )
  }

  return (
    <Button
      nativeButton={false}
      render={<a href={href} data-magnet />}
      variant="outline"
      className={cn(
        "hidden h-10 max-w-[11rem] truncate rounded-full border-bone/25 bg-black/30 px-3 font-display text-[11px] tracking-[0.14em] text-bone uppercase will-change-transform sm:inline-flex",
        className,
      )}
    >
      <UserRound /> {label}
    </Button>
  )
}
