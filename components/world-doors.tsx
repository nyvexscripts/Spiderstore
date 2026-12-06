"use client"

import Link from "next/link"
import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { cn } from "cn"
import { playDoorSound } from "@/components/lobby-fx"
import type { Category } from "@/lib/types"

type Door = {
  href: string
  index: string
  kicker: string
  title: string
  lede: string
  accent: string
  rgb: string
  art: ReactNode
  fallbackChips: string[]
}

const door: Door = {
  href: "/fivem",
  index: "01",
  kicker: "FiveM category",
  title: "FIVEM",
  lede: "Buy weapons, maps, emotes, gear and packs for your server — all inside FiveM.",
  accent: "#e10600",
  rgb: "225,6,0",
  art: <FightArt />,
  fallbackChips: ["WEAPONS", "MAPS", "EMOTES", "GEAR", "ICE", "PROP FASHION", "AURA", "BUNDLES"],
}

export function WorldDoors({ categories }: { categories: Category[] }) {
  const [lit, setLit] = useState(true)
  const [portal, setPortal] = useState(false)
  const router = useRouter()

  function enter() {
    playDoorSound()
    setPortal(true)
    window.setTimeout(() => router.push(door.href), 900)
  }

  const chips = categories.map((category) => category.name)
  const shown = (chips.length ? chips : door.fallbackChips).slice(0, 10)

  return (
    <>
      <div className="mt-8 flex justify-center">
        <article
          data-accent={door.accent}
          onMouseEnter={() => setLit(true)}
          className={cn(
            "nx-door group relative flex w-full max-w-xl min-h-[520px] flex-col overflow-hidden rounded-[28px] transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] md:min-h-[640px]",
          )}
          style={{
            background: `linear-gradient(180deg, rgba(${door.rgb},0.16), #0b0b0f 58%)`,
            boxShadow: lit ? `0 40px 120px rgba(${door.rgb},0.28)` : undefined,
          }}
        >
          <div
            className="pointer-events-none absolute inset-[9px] rounded-[20px] border-2 border-dashed opacity-80"
            style={{ borderColor: door.accent }}
          />
          <div className="relative h-[46%] min-h-[220px] overflow-hidden">
            {door.art}
            <span
              className="absolute top-3 right-4 font-display text-[clamp(48px,6vw,84px)] leading-none"
              style={{ color: door.accent }}
            >
              {door.index}
            </span>
          </div>
          <div className="relative z-10 flex flex-1 flex-col px-5 pt-4 pb-5">
            <p className="font-script text-2xl" style={{ color: door.accent, transform: "rotate(-2deg)", transformOrigin: "left" }}>
              {door.kicker}
            </p>
            <h3 className="font-display text-[clamp(3.5rem,8vw,7rem)] leading-none text-bone">{door.title}</h3>
            <p className="mt-2 text-sm text-[#cfc8ba]">{door.lede}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {shown.map((chip) => (
                <span key={chip} className="rounded-full border border-white/15 px-2.5 py-1 font-display text-[11px] tracking-[0.12em] text-bone/85 uppercase">
                  {chip}
                </span>
              ))}
            </div>
            <div className="mt-auto pt-5">
              <button
                type="button"
                onClick={enter}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 font-display text-[15px] tracking-[0.24em] text-white uppercase"
                style={{ background: door.accent }}
              >
                Enter <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </article>
      </div>

      {portal ? (
        <div className="fixed inset-0 z-[90] grid place-items-center" style={{ background: `radial-gradient(circle at center, rgba(${door.rgb},1), #07070a 70%)` }}>
          <div className="text-center">
            <p className="font-display text-[12px] tracking-[0.3em] text-white/80 uppercase">Loading the shop</p>
            <p className="mt-2 font-display text-7xl text-white md:text-9xl">{door.title}</p>
            <Link href={door.href} className="sr-only">
              Continue
            </Link>
          </div>
        </div>
      ) : null}
    </>
  )
}

function FightArt() {
  return (
    <svg viewBox="0 0 300 220" className="h-full w-full" aria-hidden>
      <rect width="300" height="220" fill="#140606" />
      <circle cx="150" cy="88" r="48" fill="#e10600" />
      {[0, 1, 2, 3].map((line) => (
        <rect key={line} x="102" y={70 + line * 12} width="96" height="6" fill="#140606" />
      ))}
      {Array.from({ length: 8 }).map((_, index) => (
        <line key={index} x1={18 + index * 38} y1="220" x2="150" y2="118" stroke="#e10600" strokeOpacity="0.7" />
      ))}
      {Array.from({ length: 4 }).map((_, index) => (
        <line key={`h${index}`} x1="10" y1={140 + index * 18} x2="290" y2={150 + index * 18} stroke="#e10600" strokeOpacity="0.45" />
      ))}
      <path d="M118 40 150 18 182 40" fill="none" stroke="#fff" strokeWidth="3" />
    </svg>
  )
}
