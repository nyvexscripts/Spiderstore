"use client"

import { useState } from "react"

export function ChainLab() {
  const [drop, setDrop] = useState(46)
  const [sway, setSway] = useState(0)

  return (
    <section className="overflow-hidden rounded-[28px] border border-gold/25 bg-black/40 p-4 md:p-6">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_220px]">
        <svg viewBox="0 0 360 280" className="w-full" aria-hidden>
          <rect width="360" height="280" rx="24" fill="#100e0a" />
          <path d="M110 40 h140 v70 c0 70-30 110-70 130 c-40-20-70-60-70-130z" fill="#2a2418" stroke="#e10600" />
          <g transform={`translate(${sway} ${drop})`}>
            {Array.from({ length: 6 }).map((_, index) => (
              <ellipse key={index} cx="180" cy={70 + index * 16} rx="10" ry="7" fill="none" stroke="#e10600" strokeWidth="3" />
            ))}
            <rect x="164" y="166" width="32" height="22" rx="3" fill="#e10600" />
          </g>
        </svg>
        <div>
          <p className="font-script text-2xl text-gold">Prueba el rig</p>
          <p className="mt-2 text-sm text-ash">
            Mueve la cadena. La app de verdad se entrega por Tebex; esto es solo el tacto.
          </p>
          <label className="mt-4 block text-[11px] font-bold uppercase tracking-[0.14em] text-ash">
            Caída {drop}
            <input className="mt-2 w-full accent-gold" type="range" min={20} max={80} value={drop} onChange={(event) => setDrop(Number(event.target.value))} />
          </label>
          <label className="mt-3 block text-[11px] font-bold uppercase tracking-[0.14em] text-ash">
            Giro {sway}
            <input className="mt-2 w-full accent-gold" type="range" min={-30} max={30} value={sway} onChange={(event) => setSway(Number(event.target.value))} />
          </label>
        </div>
      </div>
    </section>
  )
}
