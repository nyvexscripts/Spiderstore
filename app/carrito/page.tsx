import type { Metadata } from "next"
import { CartPage } from "@/components/cart-page"

export const metadata: Metadata = { title: "Carrito" }

export default async function Page({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const params = await searchParams
  return (
    <main>
      <CartPage aviso={params.aviso} />
    </main>
  )
}
