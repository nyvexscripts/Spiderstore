import { cn } from "cn"
import type { Product } from "@/lib/types"

const tones: Record<string, { wash: string; accent: string; kind: string }> = {
  weapons: { wash: "#2a0610", accent: "#e10600", kind: "bars" },
  maps: { wash: "#140810", accent: "#ff6a7a", kind: "grid" },
  emotes: { wash: "#1a0a0c", accent: "#ff4d6a", kind: "flash" },
  gear: { wash: "#1a1014", accent: "#f4ecdc", kind: "bars" },
  ice: { wash: "#140810", accent: "#ffb0b8", kind: "diamonds" },
  "prop-fashion": { wash: "#1a0c14", accent: "#ff8aa0", kind: "diamonds" },
  aura: { wash: "#120818", accent: "#e10600", kind: "flash" },
  bundles: { wash: "#16080c", accent: "#e10600", kind: "grid" },
}

function Pattern({ kind, accent }: { kind: string; accent: string }) {
  if (kind === "grid") {
    return (
      <svg className="absolute inset-0 h-full w-full opacity-70" viewBox="0 0 200 200" aria-hidden>
        {Array.from({ length: 8 }).map((_, index) => (
          <line key={`v${index}`} x1={20 + index * 22} y1="20" x2={index * 28} y2="190" stroke={accent} strokeWidth="0.6" />
        ))}
        {Array.from({ length: 6 }).map((_, index) => (
          <line key={`h${index}`} x1="10" y1={40 + index * 26} x2="190" y2={70 + index * 22} stroke={accent} strokeWidth="0.6" />
        ))}
      </svg>
    )
  }
  if (kind === "diamonds") {
    return (
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" aria-hidden>
        {Array.from({ length: 6 }).map((_, index) => (
          <polygon
            key={index}
            points={`${30 + (index % 3) * 56},${40 + Math.floor(index / 3) * 80} ${58 + (index % 3) * 56},${20 + Math.floor(index / 3) * 80} ${86 + (index % 3) * 56},${40 + Math.floor(index / 3) * 80} ${58 + (index % 3) * 56},${64 + Math.floor(index / 3) * 80}`}
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
          />
        ))}
      </svg>
    )
  }
  if (kind === "code") {
    return (
      <svg className="absolute inset-6 h-[70%] w-[calc(100%-3rem)]" viewBox="0 0 200 120" aria-hidden>
        <rect x="8" y="8" width="150" height="90" rx="8" fill="none" stroke={accent} />
        <rect x="28" y="28" width="120" height="70" rx="8" fill="none" stroke={accent} opacity="0.7" />
        <rect x="40" y="48" width="70" height="6" fill={accent} />
        <rect x="40" y="62" width="48" height="6" fill={accent} opacity="0.55" />
        <rect x="40" y="76" width="86" height="6" fill="#ff6a00" />
      </svg>
    )
  }
  if (kind === "pixels") {
    return (
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" aria-hidden>
        {[
          [40, 40],
          [56, 40],
          [72, 40],
          [48, 56],
          [64, 56],
          [120, 48],
          [136, 48],
          [152, 48],
          [128, 64],
          [144, 64],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="12" height="12" fill={accent} />
        ))}
      </svg>
    )
  }
  if (kind === "cubes") {
    return (
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" aria-hidden>
        <polygon points="100,36 148,60 100,84 52,60" fill={accent} opacity="0.85" />
        <polygon points="100,84 148,60 148,108 100,132" fill={accent} opacity="0.45" />
        <polygon points="100,84 52,60 52,108 100,132" fill={accent} opacity="0.25" />
      </svg>
    )
  }
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" aria-hidden>
      {Array.from({ length: 7 }).map((_, index) => (
        <rect key={index} x="24" y={28 + index * 22} width={90 + (index % 3) * 28} height="8" fill={accent} opacity={index % 2 ? 0.45 : 0.9} />
      ))}
    </svg>
  )
}

export function CoverArt({
  product,
  className,
  showLabel = true,
}: {
  product: Pick<Product, "name" | "categorySlug" | "categoryName" | "image">
  className?: string
  showLabel?: boolean
}) {
  if (product.image) {
    return (
      // Tebex hosts the file. Next/Image would need every CDN whitelisted.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={product.image} alt="" className={cn("h-full w-full object-cover", className)} />
    )
  }
  const tone = tones[product.categorySlug] ?? { wash: "#16140f", accent: "#e10600", kind: "bars" }
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)} style={{ background: `radial-gradient(120% 80% at 50% 0%, ${tone.accent}33, ${tone.wash})` }}>
      <Pattern kind={tone.kind} accent={tone.accent} />
      {showLabel ? (
        <p
          className="absolute bottom-3 left-3 text-[10px] font-bold uppercase tracking-[0.16em]"
          style={{ color: tone.accent }}
        >
          {product.categoryName}
        </p>
      ) : null}
    </div>
  )
}
