import { FeatureReel } from "@/components/feature-reel"
import { MaskButton, MaskHint, MaskPortal, ShopReveal } from "@/components/mask-portal"
import { WorldDoors } from "@/components/world-doors"
import { storeConfig } from "@/store.config"
import type { Catalog } from "@/lib/types"

export function HomeLobby({ catalog }: { catalog: Catalog }) {
  return (
    <MaskPortal>
    <div className="nx-scanlines">
      <section className="relative flex h-[100svh] flex-col overflow-hidden">
        {Array.from({ length: 22 }).map((_, index) => (
          <span
            key={index}
            className="nx-dust pointer-events-none absolute size-1 rounded-full bg-gold"
            style={{
              left: `${(index * 47) % 100}%`,
              top: `${(index * 29) % 90}%`,
              animationDelay: `${(index % 7) * 0.4}s`,
              opacity: 0.5,
            }}
          />
        ))}

        <div className="relative min-h-0 flex-1">
          <h1
            className="pointer-events-none absolute top-[8svh] left-1/2 z-0 w-[96vw] -translate-x-1/2 text-center font-display leading-[0.84] text-bone uppercase"
            style={{
              fontSize: "clamp(64px, 17vw, 300px)",
              textShadow: "0 0 80px rgba(225,6,0,0.28)",
            }}
          >
            {storeConfig.name}
          </h1>
          <MaskButton className="absolute top-[46%] left-1/2 z-40 w-[min(28svh,34vw)] max-w-[260px] -translate-x-1/2 -translate-y-[55%]" />
          <p
            className="nx-outline pointer-events-none absolute bottom-[15svh] left-1/2 z-30 w-[96vw] -translate-x-1/2 text-center font-display leading-[0.84] uppercase"
            style={{ fontSize: "clamp(64px, 17vw, 300px)" }}
          >
            {storeConfig.mark}
          </p>
        </div>

        <div className="relative z-20 grid shrink-0 items-end gap-4 px-[clamp(18px,3.4vw,54px)] pb-5 md:grid-cols-3 md:pb-7">
          <div className="max-w-[34ch]">
            <p className="font-script text-[1.7em] text-gold" style={{ transform: "rotate(-3deg)", transformOrigin: "left" }}>
              {storeConfig.script}
            </p>
            <p className="mt-2 text-[14px] leading-6 text-[#cfc8ba] md:text-[15px]">{storeConfig.lede}</p>
          </div>
          <MaskHint />
          <div className="hidden justify-self-end md:block">
            <Badge />
          </div>
        </div>
      </section>

      <ShopReveal>
      <Tape />

      <section id="mundos" className="scroll-mt-24 px-4 py-[clamp(70px,10vw,130px)] pb-[clamp(40px,6vw,100px)]">
        <div className="mx-auto max-w-[1400px]">
          <p className="text-center font-display text-[13px] tracking-[0.34em] text-gold uppercase">One category · full shop</p>
          <h2
            className="mt-3 text-center font-display leading-[0.92] text-bone uppercase"
            style={{ fontSize: "clamp(54px, 9vw, 150px)" }}
          >
            Enter <span className="nx-outline">FiveM</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-sm leading-6 text-[#cfc8ba]">
            Weapons, maps, emotes, gear and packs — everything for your FiveM server in one door.
          </p>
          <WorldDoors categories={catalog.categories} />
        </div>
      </section>

      <FeatureReel />

      <div className="overflow-hidden py-4">
        <div className="nx-marquee-reverse flex w-max gap-10">
          {Array.from({ length: 2 }).map((_, copy) => (
            <p
              key={copy}
              className="nx-outline font-display leading-none whitespace-nowrap uppercase"
              style={{ fontSize: "clamp(70px, 13vw, 230px)", WebkitTextStrokeWidth: "1.5px", opacity: 0.85 }}
            >
              {storeConfig.name} {storeConfig.mark} · {storeConfig.name} {storeConfig.mark} ·
            </p>
          ))}
        </div>
      </div>
      </ShopReveal>
    </div>
    </MaskPortal>
  )
}

function Badge() {
  return (
    <div className="relative size-[clamp(92px,10vw,132px)]">
      <svg viewBox="0 0 140 140" className="nx-spin size-full" aria-hidden>
        <defs>
          <path id="nx-ring" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" />
        </defs>
        <text fill="#f4ecdc" fontSize="11" letterSpacing="2.2" className="font-display">
          <textPath href="#nx-ring">
            SPIDER STORE · FIVEM READY · SPIDER STORE ·
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-5xl text-gold" style={{ textShadow: "0 0 24px rgba(225,6,0,0.55)" }}>
        01
      </span>
    </div>
  )
}

function Tape() {
  const text = `${storeConfig.name} ${storeConfig.mark} ✕ FIVEM ✕ WEAPONS ✕ MAPS ✕ EMOTES ✕ GEAR ✕ ICE ✕ PROP FASHION ✕ AURA ✕ BITE BACK ✕ `
  return (
    <div className="relative -mt-[30px] h-[150px] overflow-hidden">
      <div className="absolute inset-x-[-6vw] top-4 -rotate-[2.4deg] bg-gold py-2 text-white shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
        <div className="nx-marquee flex w-max">
          <span className="px-4 font-display text-[25px] tracking-[0.14em] uppercase">{text.repeat(2)}</span>
          <span className="px-4 font-display text-[25px] tracking-[0.14em] uppercase">{text.repeat(2)}</span>
        </div>
      </div>
      <div className="absolute inset-x-[-6vw] top-[68px] rotate-[1.8deg] border-y-2 border-dashed border-gold bg-[#0c0c10] py-2 text-gold shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
        <div className="nx-marquee-reverse flex w-max">
          <span className="px-4 font-display text-[25px] tracking-[0.14em] uppercase">{text.repeat(2)}</span>
          <span className="px-4 font-display text-[25px] tracking-[0.14em] uppercase">{text.repeat(2)}</span>
        </div>
      </div>
    </div>
  )
}
