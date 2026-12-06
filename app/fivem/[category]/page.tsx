import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ShopBrowser } from "@/components/shop-browser"
import { byWorld, getCatalog } from "@/lib/catalog"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>
}): Promise<Metadata> {
  const { category } = await params
  const catalog = await getCatalog()
  const match = catalog.categories.find((item) => item.slug === category && item.world === "fivem")
  return { title: match?.name ?? "FiveM" }
}

export default async function FiveMCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params
  const catalog = await getCatalog()
  const shop = byWorld(catalog, "fivem")
  const category = shop.categories.find((item) => item.slug === slug)
  if (!category) notFound()
  const products = shop.products.filter((product) => product.categorySlug === slug)
  return (
    <main className="pt-36">
      <ShopBrowser
        kicker="FiveM"
        title={category.name}
        lede={category.description || "Packages in this category."}
        products={products}
        categories={shop.categories}
        activeCategory={slug}
        categoryBase="/fivem"
      />
    </main>
  )
}
