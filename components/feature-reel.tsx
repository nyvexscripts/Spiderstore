"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const frames = ["STANCE", "STRIKE", "FINISH"]

export function FeatureReel() {
  const [playing, setPlaying] = useState(true)
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % frames.length), 1400)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <section className="mx-auto grid max-w-[1400px] items-center gap-[clamp(24px,4vw,70px)] px-4 py-16 md:grid-cols-[0.8fr_1.25fr] md:py-24">
      <div>
        <p className="font-display text-[12px] tracking-[0.28em] text-gold uppercase">Now showing</p>
        <h2 className="font-display leading-[0.85] text-bone" style={{ fontSize: "clamp(54px, 8vw, 120px)" }}>
          SPIDER
          <span className="nx-outline block">DROP</span>
        </h2>
        <p className="mt-4 max-w-md text-[15px] leading-6 text-[#cfc8ba]">
          Everything under FiveM: weapons, maps, emotes, gear and packs, built to land clean.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/fivem" />}
          className="mt-6 h-12 rounded-full bg-gold px-6 font-display text-[13px] tracking-[0.18em] text-white uppercase"
        >
          Enter FiveM
        </Button>
      </div>
      <div className="relative aspect-video rotate-[1.2deg] overflow-hidden rounded-[22px] border border-gold/35 bg-[radial-gradient(circle_at_50%_40%,rgba(225,6,0,0.4),#120608_62%)] shadow-[0_40px_120px_rgba(0,0,0,0.55)] transition hover:rotate-0">
        <span className="absolute top-3.5 left-3.5 size-[34px] border-t-2 border-l-2 border-gold" />
        <span className="absolute top-3.5 right-3.5 size-[34px] border-t-2 border-r-2 border-gold" />
        <span className="absolute bottom-3.5 left-3.5 size-[34px] border-b-2 border-l-2 border-gold" />
        <span className="absolute right-3.5 bottom-3.5 size-[34px] border-r-2 border-b-2 border-gold" />
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="mb-4 grid size-24 place-items-center rounded-full bg-gold text-2xl text-white shadow-[0_0_28px_rgba(225,6,0,0.55)]"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? "❚❚" : "▶"}
          </button>
          <p className="font-display text-5xl text-bone md:text-7xl">{frames[frame]}</p>
          <p className="mt-2 font-display text-[11px] tracking-[0.2em] text-gold uppercase">FiveM drop reel</p>
          <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
            <div className={playing ? "nx-bar h-full bg-gold" : "h-full w-1/2 bg-gold"} />
          </div>
        </div>
      </div>
    </section>
  )
}
