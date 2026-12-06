"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { HeroMark } from "@/components/mark"
import { playDoorSound } from "@/components/lobby-fx"
import { cn } from "cn"

type Gate = {
  open: boolean
  burst: boolean
  enter: () => void
}

type WebPhase = "off" | "pull" | "split"

const MaskContext = createContext<Gate | null>(null)

function useMask() {
  const gate = useContext(MaskContext)
  if (!gate) throw new Error("Mask controls must sit inside MaskPortal")
  return gate
}

export function MaskPortal({ children }: { children: ReactNode }) {
  const router = useRouter()
  const open = false
  const [burst, setBurst] = useState(false)
  const [phase, setPhase] = useState<WebPhase>("off")

  function enter() {
    if (phase !== "off") return
    playDoorSound()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      router.push("/fivem")
      return
    }
    setBurst(true)
    setPhase("pull")
    window.setTimeout(() => setPhase("split"), 920)
    window.setTimeout(() => router.push("/fivem"), 1880)
  }

  return (
    <MaskContext.Provider value={{ open, burst, enter }}>
      {children}
      {phase !== "off" ? <WebSplit phase={phase} /> : null}
    </MaskContext.Provider>
  )
}

function WebSplit({ phase }: { phase: Exclude<WebPhase, "off"> }) {
  const split = phase === "split"
  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden bg-[#07070a]" role="status" aria-label="Entrando a FiveM">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,6,0,0.55),#07070a_58%)]" />
      <div
        className={cn("absolute inset-0", split ? "nx-web-split-left" : "nx-web-pull-left")}
        style={{ clipPath: "inset(0 50% 0 0)" }}
      >
        <FullWeb />
      </div>
      <div
        className={cn("absolute inset-0", split ? "nx-web-split-right" : "nx-web-pull-right")}
        style={{ clipPath: "inset(0 0 0 50%)" }}
      >
        <FullWeb />
      </div>
      <div className={cn("absolute inset-0 grid place-items-center", split ? "nx-web-title-in" : "opacity-0")}>
        <div className="text-center">
          <p className="font-display text-[12px] tracking-[0.3em] text-white/80 uppercase">Loading the shop</p>
          <p className="mt-2 font-display text-7xl text-white md:text-9xl">FIVEM</p>
        </div>
      </div>
    </div>
  )
}

function FullWeb() {
  const spokes = 12
  const rings = [9, 16, 23, 30, 37, 44, 52]
  const anchor = [
    [4, 4],
    [96, 4],
    [4, 96],
    [96, 96],
    [50, 3],
    [50, 97],
    [3, 50],
    [97, 50],
  ]
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <rect width="100" height="100" fill="#07070a" />
      {anchor.map(([x, y]) => (
        <line key={`${x}-${y}`} x1="50" y1="50" x2={x} y2={y} stroke="#e10600" strokeWidth="0.28" opacity="0.8" />
      ))}
      {Array.from({ length: spokes }).map((_, index) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * index) / spokes
        return (
          <line
            key={index}
            x1="50"
            y1="50"
            x2={50 + Math.cos(angle) * 62}
            y2={50 + Math.sin(angle) * 62}
            stroke="#f4ecdc"
            strokeWidth="0.34"
            opacity="0.9"
          />
        )
      })}
      {rings.map((radius, ring) => {
        const points = Array.from({ length: spokes }, (_, index) => {
          const angle = -Math.PI / 2 + (Math.PI * 2 * index) / spokes + ring * 0.08
          return `${50 + Math.cos(angle) * radius},${50 + Math.sin(angle) * radius}`
        }).join(" ")
        return (
          <polygon
            key={radius}
            points={points}
            fill="none"
            stroke={ring % 2 === 0 ? "#e10600" : "#f4ecdc"}
            strokeWidth="0.4"
            strokeLinejoin="round"
          />
        )
      })}
      <circle cx="50" cy="50" r="1.3" fill="#e10600" />
    </svg>
  )
}

export function MaskButton({ className }: { className?: string }) {
  const { burst, enter } = useMask()
  return (
    <button
      type="button"
      onClick={enter}
      aria-label="Entrar a FiveM"
      className={cn("group cursor-pointer border-0 bg-transparent p-0", className)}
    >
      <span className={cn("relative block", burst ? "nx-mask-burst" : "nx-mask-idle")}>
        <span className={cn("nx-mask-ring", burst && "nx-mask-ring-play")} />
        <span className={cn("nx-mask-ring nx-mask-ring-late", burst && "nx-mask-ring-play")} />
        <HeroMark className="relative w-full" />
      </span>
      {burst ? <span className="nx-mask-flash" /> : null}
    </button>
  )
}

export function ShopReveal({ children }: { children: ReactNode }) {
  const { open } = useMask()
  if (!open) return null
  return children
}

export function MaskHint() {
  const { enter } = useMask()
  return (
    <button type="button" onClick={enter} className="text-center font-display text-[13px] tracking-[0.3em] text-bone uppercase">
      Click the mask
      <span className="nx-nod mt-2 block text-gold">↓</span>
    </button>
  )
}
