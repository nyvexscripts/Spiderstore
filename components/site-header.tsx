"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircle, ShoppingBag } from "lucide-react"
import { AuthButton } from "@/components/auth-button"
import { Button } from "@/components/ui/button"
import { LogoMark } from "@/components/mark"
import { useChrome } from "@/components/providers"
import { navItems, storeConfig } from "@/store.config"
import { cn } from "cn"

export function SiteHeader() {
  const path = usePathname()
  const { on, toggle, count, setOpen } = useChrome()

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-[rgba(7,7,10,0.92)] via-[rgba(7,7,10,0.55)] to-transparent px-3 py-3 md:px-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" data-magnet className="flex items-center gap-2 will-change-transform">
          <LogoMark className="size-10" sizes="80px" />
          <span className="font-display text-[15px] tracking-[0.16em] text-bone uppercase">
            {storeConfig.name} <span className="text-gold">{storeConfig.mark}</span>
          </span>
        </Link>
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex">
          {navItems.map((item) => {
            const active = path === item.href || path.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative font-display text-[14px] tracking-[0.2em] uppercase",
                  active ? "text-gold" : "text-bone/85 hover:text-bone",
                )}
              >
                {item.label}
                <span className={cn("absolute -bottom-1 left-0 h-0.5 w-full bg-gold transition-transform", active ? "scale-x-100" : "scale-x-0")} />
              </Link>
            )
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Button
            nativeButton={false}
            render={<Link href="/conectar" data-magnet />}
            className="hidden h-10 rounded-full bg-gold px-4 font-display text-[12px] tracking-[0.16em] text-white uppercase shadow-[0_0_24px_rgba(225,6,0,0.4)] will-change-transform md:inline-flex"
          >
            <span className="mr-2 size-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]" />
            Connect
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/conectar" data-magnet />}
            size="icon"
            variant="outline"
            className="size-10 rounded-full border-gold/40 bg-gold text-white will-change-transform md:hidden"
            aria-label="Connect"
          >
            <MessageCircle />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            data-magnet
            className="relative size-10 rounded-full border-bone/25 bg-black/30 will-change-transform"
            aria-label="Open cart"
            onClick={() => setOpen(true)}
          >
            <ShoppingBag />
            {count > 0 ? (
              <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-gold text-[10px] font-bold text-white">
                {count}
              </span>
            ) : null}
          </Button>
          <AuthButton />
          <AuthButton compact className="sm:hidden" />
          <Button
            type="button"
            variant="outline"
            aria-pressed={on}
            onClick={toggle}
            className="h-10 rounded-full border-gold/50 bg-black/30 px-3 font-display text-[10px] tracking-[0.14em] text-gold uppercase"
          >
            <span className="nx-eq mr-1 flex h-3 items-end gap-0.5" aria-hidden>
              <i className="block w-0.5 bg-gold" />
              <i className="block w-0.5 bg-gold" />
              <i className="block w-0.5 bg-gold" />
            </span>
            <span className="hidden sm:inline">{on ? "Sound on" : "Sound off"}</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
