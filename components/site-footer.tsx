import Link from "next/link"
import { NewsletterForm } from "@/components/newsletter-form"
import { navItems, storeConfig } from "@/store.config"

const socials = [
  ["Discord", storeConfig.discordUrl],
  ["Instagram", storeConfig.instagramUrl],
  ["YouTube", storeConfig.youtubeUrl],
  ["TikTok", storeConfig.tiktokUrl],
].filter((entry): entry is [string, string] => Boolean(entry[1]))

export function SiteFooter() {
  return (
    <footer id="pie" className="border-t border-bone/10 px-4 pt-10 pb-28 md:px-8 md:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em]">
            Ofertas exclusivas <span className="font-normal text-ash">y primeros looks, directo a tu correo.</span>
          </p>
        </div>
        <NewsletterForm />
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-4 border-t border-bone/10 pt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-ash md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {storeConfig.name} {storeConfig.mark}.
          {storeConfig.cityLine ? ` ${storeConfig.cityLine}.` : ""} Archivos digitales.
        </p>
        <div className="flex flex-wrap gap-4">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-bone">
              {item.label}
            </Link>
          ))}
          <Link href="/conectar" className="hover:text-bone">
            Socials
          </Link>
          <Link href="/terminos" className="hover:text-bone">
            Terms
          </Link>
          <Link href="/privacidad" className="hover:text-bone">
            Privacy
          </Link>
          <Link href="/envios" className="hover:text-bone">
            Delivery
          </Link>
          <a href="#top" className="hover:text-bone">
            Back to top
          </a>
        </div>
      </div>
      {socials.length || storeConfig.phone ? (
        <p className="mx-auto mt-3 max-w-6xl text-xs text-ash">
          {socials.map(([label, href]) => (
            <a key={label} href={href} className="mr-4 underline-offset-2 hover:text-bone hover:underline">
              {label}
            </a>
          ))}
          {storeConfig.phone ? <span>{storeConfig.phone}</span> : null}
        </p>
      ) : null}
    </footer>
  )
}
