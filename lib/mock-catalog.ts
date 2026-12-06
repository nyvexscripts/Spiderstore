import type { Catalog, Category, Product } from "@/lib/types"

export type ShopGroup = {
  slug: string
  name: string
  description: string
}

/** Fixed FiveM filters. Tebex packages are mapped into these. */
export const shopGroups: ShopGroup[] = [
  {
    slug: "weapons",
    name: "WEAPONS",
    description: "Digital weapon packs for your FiveM server. Game files only — not real weapons.",
  },
  {
    slug: "maps",
    name: "MAPS",
    description: "FiveM arenas, gyms and street rings for the server. Map files only.",
  },
  {
    slug: "emotes",
    name: "EMOTES",
    description: "Fight stances and short animations for your ped.",
  },
  {
    slug: "gear",
    name: "GEAR",
    description: "Tops, bottoms and gloves for the fighter look.",
  },
  {
    slug: "ice",
    name: "ICE",
    description: "Chains and shine for after the fight. Digital jewelry.",
  },
  {
    slug: "prop-fashion",
    name: "PROP FASHION",
    description: "Props and fashion pieces for your ped — bags, phones, accessories.",
  },
  {
    slug: "aura",
    name: "AURA",
    description: "Aura effects and glow packs for the character.",
  },
  {
    slug: "bundles",
    name: "BUNDLES",
    description: "Several FiveM files in one package.",
  },
]

export function shopCategories(): Category[] {
  return shopGroups.map((group, groupIndex) => ({
    id: group.slug,
    slug: group.slug,
    name: group.name,
    description: group.description,
    world: "fivem",
    order: groupIndex,
    image: null,
  }))
}

/** Map a Tebex category / package name onto one of our shop filters. */
export function mapToShopCategory(categoryName: string, packageName: string): ShopGroup {
  const hay = `${categoryName} ${packageName}`.toLowerCase()

  const exact = shopGroups.find((group) => {
    const slug = group.slug.replace(/-/g, " ")
    return (
      hay.includes(group.slug) ||
      hay.includes(slug) ||
      hay.includes(group.name.toLowerCase())
    )
  })
  if (exact && !/^packages?$/.test(categoryName.trim().toLowerCase())) {
    // Prefer exact category match when Tebex category is one of ours.
    const catOnly = categoryName.toLowerCase()
    const fromCategory = shopGroups.find(
      (group) =>
        catOnly === group.slug ||
        catOnly === group.slug.replace(/-/g, " ") ||
        catOnly === group.name.toLowerCase(),
    )
    if (fromCategory) return fromCategory
  }

  if (/(weapon|arma|gun)/.test(hay)) return shopGroups.find((g) => g.slug === "weapons")!
  if (/(map|mapa|arena|mlo)/.test(hay)) return shopGroups.find((g) => g.slug === "maps")!
  if (/(aura|glow|efecto|efectos|vfx|particle)/.test(hay)) return shopGroups.find((g) => g.slug === "aura")!
  if (/(emote|anim|punch|stance)/.test(hay)) return shopGroups.find((g) => g.slug === "emotes")!
  if (/(prop|fashion|bag|phone|accesorio)/.test(hay)) return shopGroups.find((g) => g.slug === "prop-fashion")!
  if (/(ice|chain|grill|jewelry|joya)/.test(hay)) return shopGroups.find((g) => g.slug === "ice")!
  if (/(gear|cloth|ropa|hoodie|glove|outfit)/.test(hay)) return shopGroups.find((g) => g.slug === "gear")!
  if (exact) return exact
  return shopGroups.find((g) => g.slug === "bundles")!
}

export function mockCatalog(): Catalog {
  return { source: "mock", warning: null, categories: shopCategories(), products: [] as Product[] }
}
