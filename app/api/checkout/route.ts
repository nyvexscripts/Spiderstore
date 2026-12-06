import { NextResponse } from "next/server"
import { beginCheckout, ShopError } from "@/lib/cart"

export async function POST(req: Request) {
  try {
    const result = await beginCheckout(req)
    return NextResponse.json(result, { headers: { "cache-control": "no-store" } })
  } catch (error) {
    const status = error instanceof ShopError ? error.status : 500
    const message = error instanceof Error ? error.message : "No se pudo abrir el pago."
    return NextResponse.json({ error: message }, { status })
  }
}
