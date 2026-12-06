import type { Metadata } from "next"
import { ShopBrowser } from "@/components/shop-browser"
import { byWorld, getCatalog } from "@/lib/catalog"

export const metadata: Metadata = { title: "FiveM" }

export default async function FiveMPage() {
  const catalog = await getCatalog()
  const shop = byWorld(catalog, "fivem")
  return (
    <main className="pt-36">
      <ShopBrowser
        kicker="Category · FiveM"
        title="FIVEM"
        lede={
          catalog.warning && catalog.products.length === 0
            ? catalog.warning
            : "Weapons, maps, emotes, gear and packs. Open a filter or search — everything sells inside FiveM."
        }
        products={shop.products}
        categories={shop.categories}
        categoryBase="/fivem"
      />
    </main>
  )
}
