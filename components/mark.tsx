import Image from "next/image"
import { storeConfig } from "@/store.config"
import { cn } from "cn"

/** Spider-Man head mark — not the bubble logo with the web. */
const headSrc = "/brand/spiderman-head-hero.png"

export function LogoMark({
  className = "size-9",
  sizes = "80px",
}: {
  className?: string
  sizes?: string
}) {
  return (
    <span className={cn("relative inline-flex overflow-hidden rounded-full bg-black", className)}>
      <Image
        src={headSrc}
        alt=""
        fill
        className="object-contain p-[12%]"
        sizes={sizes}
        quality={95}
        priority
      />
    </span>
  )
}

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src={headSrc}
      alt={`${storeConfig.name} ${storeConfig.mark}`}
      width={1024}
      height={1024}
      priority
      quality={95}
      sizes="(max-width: 768px) 40vw, 280px"
      className={cn("h-auto w-full", className)}
    />
  )
}

export function HeroMark({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div className="absolute inset-[-18%] rounded-full bg-[radial-gradient(circle,rgba(225,6,0,0.4),transparent_68%)]" />
      <BrandLogo className="relative drop-shadow-[0_12px_40px_rgba(225,6,0,0.45)]" />
    </div>
  )
}
