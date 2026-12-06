import type { Metadata } from "next"
import { storeConfig } from "@/store.config"

export const metadata: Metadata = { title: "Terms" }

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-36 pb-12">
      <h1 className="font-display text-6xl text-bone">TERMS</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-bone/85">
        <p>
          {storeConfig.name} {storeConfig.mark} sells digital FiveM files for game servers: gear, emotes, packs and ice. No physical products.
        </p>
        <p>
          When Tebex is connected, Tebex processes payment. This site never stores card numbers. Delivery is whatever you configure on each package.
        </p>
        <p>
          Weapon packages in the catalog are game models only. They are not real weapons, parts, or instructions to make them.
        </p>
        <p>Sample mode does not charge. A sample order only exists in that browser.</p>
        <p>
          Update this page with your legal name, refund rules and support channel before you sell.
          {storeConfig.supportEmail ? ` Support: ${storeConfig.supportEmail}.` : ""}
        </p>
      </div>
    </main>
  )
}
