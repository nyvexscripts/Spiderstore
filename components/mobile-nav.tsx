"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

const tabs = [
  { href: "/", label: "Lobby", icon: "⌂", accent: "#e10600" },
  { href: "/fivem", label: "FiveM", icon: "🥊", accent: "#e10600" },
  { href: "/conectar", label: "Connect", icon: "🕸", accent: "#ffffff" },
  { href: "/api/auth/login", label: "Login", icon: "◎", accent: "#ffffff" },
]

export function MobileNav() {
  const path = usePathname()
  return (
    <nav className="fixed inset-x-[10px] bottom-[10px] z-40 rounded-[22px] border border-white/10 bg-[rgba(10,10,14,0.88)] p-1 backdrop-blur-[14px] md:hidden">
      <ul className="grid grid-cols-4">
        {tabs.map((tab) => {
          const active = tab.href === "/" ? path === "/" : path === tab.href || path.startsWith(`${tab.href}/`)
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-[16px] px-1 py-2 font-display text-[10px] tracking-[0.1em] uppercase",
                  active ? "text-current" : "text-bone/65",
                )}
                style={
                  active
                    ? {
                        color: tab.accent === "#ffffff" ? "#fff" : tab.accent,
                        background: "rgba(225,6,0,0.14)",
                        boxShadow: `inset 0 0 0 1px ${tab.accent}`,
                      }
                    : undefined
                }
              >
                <span className="text-base leading-none">{tab.icon}</span>
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
