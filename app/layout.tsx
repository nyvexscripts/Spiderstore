import type { Metadata } from "next"
import { Anton, Inter, Permanent_Marker } from "next/font/google"
import { MobileNav } from "@/components/mobile-nav"
import { Providers } from "@/components/providers"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { getCatalog } from "@/lib/catalog"
import { storeConfig } from "@/store.config"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" })
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"], variable: "--font-marker" })

export const metadata: Metadata = {
  title: {
    default: `${storeConfig.name} ${storeConfig.mark}`,
    template: `%s · ${storeConfig.name}`,
  },
  description: storeConfig.lede,
}

export const dynamic = "force-dynamic"

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const catalog = await getCatalog()
  return (
    <html lang="es" className={`dark ${inter.variable} ${anton.variable} ${marker.variable}`}>
      <body id="top">
        <Providers source={catalog.source} warning={catalog.warning}>
          <SiteHeader />
          {children}
          <SiteFooter />
          <MobileNav />
        </Providers>
      </body>
    </html>
  )
}
