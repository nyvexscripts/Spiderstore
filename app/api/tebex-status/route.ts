import { NextResponse } from "next/server"
import { getCatalog } from "@/lib/catalog"
import { hasTebex } from "@/lib/tebex"

export const dynamic = "force-dynamic"

/** Diagnóstico sin secretos: ¿hay token? ¿cuántos paquetes devolvió Tebex? */
export async function GET() {
  const connected = hasTebex()
  const catalog = await getCatalog()
  return NextResponse.json({
    connected,
    source: catalog.source,
    warning: catalog.warning,
    categories: catalog.categories.length,
    packages: catalog.products.length,
    categoryNames: catalog.categories.map((item) => item.name),
    packagesByCategory: catalog.products.map((item) => ({
      name: item.name,
      category: item.categoryName,
    })),
  })
}
