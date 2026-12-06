import { cache } from "react"
import { mapToShopCategory, mockCatalog, shopCategories } from "@/lib/mock-catalog"
import { hasTebex, loadTebexCatalog, ShopError } from "@/lib/tebex"
import type { Catalog, Product, World } from "@/lib/types"

function withShopFilters(catalog: Catalog): Catalog {
  const categories = shopCategories()
  const products: Product[] = catalog.products.map((product) => {
    const group = mapToShopCategory(product.categoryName, product.name)
    return {
      ...product,
      categorySlug: group.slug,
      categoryName: group.name,
      world: "fivem",
    }
  })
  return {
    ...catalog,
    categories,
    products,
  }
}

export const getCatalog = cache(async (): Promise<Catalog> => {
  if (!hasTebex()) return mockCatalog()
  try {
    const live = await loadTebexCatalog()
    return withShopFilters(live)
  } catch (error) {
    const warning =
      error instanceof ShopError
        ? error.message
        : "No pude leer la tienda de Tebex."
    return { source: "tebex", warning, categories: shopCategories(), products: [] }
  }
})

export function byWorld(catalog: Catalog, world: World) {
  return {
    categories: catalog.categories.filter((category) => category.world === world),
    products: catalog.products.filter((product) => product.world === world),
  }
}
