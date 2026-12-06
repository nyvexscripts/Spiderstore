"use client"

import { useEffect, useState } from "react"
import { LogoMark } from "@/components/mark"
import { storeConfig } from "@/store.config"

export function LobbySplash({ onDone }: { onDone?: () => void }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<"load" | "rip" | "gone">("load")

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("gone")
      onDone?.()
      return
    }

    let raf = 0
    const start = performance.now()
    const duration = 2100
    let last = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const raw = 1 - Math.pow(1 - t, 2.35)
      const next = t >= 1 ? 100 : Math.min(99, Math.floor(raw * 100))
      last = Math.max(last, next)
      setProgress(last)
      if (t < 1) raf = requestAnimationFrame(tick)
      else {
        setProgress(100)
        window.setTimeout(() => setPhase("rip"), 280)
        window.setTimeout(() => {
          setPhase("gone")
          onDone?.()
        }, 1300)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onDone])

  if (phase === "gone") return null

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden" role="status" aria-live="polite" aria-label={`Loading ${progress}%`}>
      <div
        className={`absolute inset-0 bg-[#050507] transition-transform duration-[1050ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          phase === "rip" ? "-translate-x-[58%] -translate-y-[18%] -rotate-[3deg]" : ""
        }`}
        style={{ clipPath: phase === "load" ? undefined : "polygon(0 0, 100% 0, 0 100%)" }}
      />
      <div
        className={`absolute inset-0 bg-[#050507] transition-transform duration-[1050ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          phase === "rip" ? "translate-x-[58%] translate-y-[18%] rotate-[3deg]" : ""
        }`}
        style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
      />

      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <line
          x1="78"
          y1="0"
          x2="22"
          y2="100"
          stroke="#e10600"
          strokeWidth="0.45"
          className={phase === "rip" ? "opacity-0 transition-opacity duration-300" : "opacity-100"}
        />
        {Array.from({ length: 16 }).map((_, index) => {
          const t = index / 15
          const x = 78 - t * 56
          const y = t * 100
          return (
            <line
              key={index}
              x1={x - 1.1}
              y1={y - 1.8}
              x2={x + 1.1}
              y2={y + 1.8}
              stroke="#e10600"
              strokeWidth="0.35"
              className={phase === "rip" ? "opacity-0" : "opacity-90"}
            />
          )
        })}
      </svg>

      <div
        className={`absolute inset-0 grid place-items-center transition-all duration-700 ${
          phase === "rip" ? "scale-150 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <div className="flex flex-col items-center px-6 text-center">
          <div className="nx-thump">
            <LogoMark
              className="size-[120px] drop-shadow-[0_0_28px_rgba(225,6,0,0.55)] md:size-[148px]"
              sizes="(max-width: 768px) 120px, 148px"
            />
          </div>
          <p className="mt-5 font-display text-[15px] tracking-[0.34em] text-bone uppercase">
            {storeConfig.name} {storeConfig.mark}
          </p>
          <p className="mt-3 font-display text-[13px] tracking-[0.2em] text-gold tabular-nums">{progress}%</p>
        </div>
      </div>
    </div>
  )
}
