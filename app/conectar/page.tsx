import type { Metadata } from "next"
import { hasTebex } from "@/lib/tebex"
import { storeConfig } from "@/store.config"

export const metadata: Metadata = { title: "Conectar" }

const socials = [
  ["Discord", storeConfig.discordUrl],
  ["Instagram", storeConfig.instagramUrl],
  ["YouTube", storeConfig.youtubeUrl],
  ["TikTok", storeConfig.tiktokUrl],
].filter((entry): entry is [string, string] => Boolean(entry[1]))

export default function ConnectPage() {
  const live = hasTebex()
  return (
    <main className="mx-auto max-w-3xl px-4 pt-36 pb-12">
      <p className="font-script text-2xl text-gold">Conectar</p>
      <h1 className="font-display text-6xl leading-none text-bone md:text-8xl">TEBEX</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-ash">
        Tus paquetes ya hechos en Tebex no se suben a mano. Spider Store los lee con el Public Token y los muestra en FiveM.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {socials.length === 0 ? (
          <p className="text-sm text-ash">Sin redes aún. Pon Discord, Instagram, YouTube o TikTok en store.config.ts.</p>
        ) : (
          socials.map(([label, href]) => (
            <a key={label} href={href} className="rounded-full border border-gold/40 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
              {label}
            </a>
          ))
        )}
      </div>

      <section className="mt-12 rounded-[28px] border border-gold/25 bg-black/40 p-5 md:p-7">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
          {live ? "Tebex conectado aquí" : "Tus secretos ya están listos"}
        </p>
        <h2 className="mt-2 font-display text-4xl text-bone">CARGAR TUS PAQUETES</h2>
        <p className="mt-3 text-sm leading-6 text-bone/85">
          {live
            ? "Este entorno ya lee Tebex. FiveM muestra las categorías y paquetes públicos de tu webstore."
            : "En Cursor ya están vinculados TEBEX_PUBLIC_TOKEN y TEBEX_PRIVATE_KEY a Spider Store. Confirma Publish y la app publicada trae tus paquetes reales."}
        </p>
        <ol className="mt-4 space-y-3 text-sm leading-6 text-bone/85">
          <li>
            1. En{" "}
            <a href="https://creator.tebex.io" className="text-gold underline-offset-2 hover:underline" target="_blank" rel="noreferrer">
              creator.tebex.io
            </a>{" "}
            abre tu webstore. Packages → publicados / a la venta (los que ya configuraste).
          </li>
          <li>2. Developers → API Keys → Public Token. En Cursor ya está guardado como secreto; no lo pegues en el chat.</li>
          <li>3. Pulsa Publish en este agente y confirma. La app usa el token y FiveM se llena con tus categorías y paquetes de Tebex.</li>
          <li>4. El checkout y la entrega siguen en Tebex (FiveM, Discord, etc. según cada package).</li>
        </ol>
        <p className="mt-5 text-xs leading-5 text-ash">
          Si después de publicar FiveM sigue vacío: cada package debe estar Enabled (no disabled), asignado a una categoría en Tebex, el Public Token del webstore correcto, y Headless activo.
        </p>

      </section>
    </main>
  )
}
