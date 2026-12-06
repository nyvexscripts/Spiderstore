import { NextResponse } from "next/server"
import {
  addToCart,
  applyCoupon,
  clearCoupon,
  getCart,
  removeFromCart,
  setCartQty,
  ShopError,
} from "@/lib/cart"

function fail(error: unknown) {
  const status = error instanceof ShopError ? error.status : 500
  const message = error instanceof Error ? error.message : "No se pudo actualizar el carrito."
  return NextResponse.json({ error: message }, { status, headers: { "cache-control": "no-store" } })
}

export async function GET() {
  try {
    return NextResponse.json(await getCart(), { headers: { "cache-control": "no-store" } })
  } catch (error) {
    return fail(error)
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: string
      id?: string
      qty?: number
      code?: string
    }
    const action = body.action
    if (action === "add") return NextResponse.json(await addToCart(String(body.id ?? ""), Number(body.qty ?? 1), req))
    if (action === "qty") return NextResponse.json(await setCartQty(String(body.id ?? ""), Number(body.qty ?? 1)))
    if (action === "remove") return NextResponse.json(await removeFromCart(String(body.id ?? "")))
    if (action === "coupon") return NextResponse.json(await applyCoupon(String(body.code ?? "")))
    if (action === "uncoupon") return NextResponse.json(await clearCoupon(String(body.code ?? "")))
    return NextResponse.json({ error: "Acción desconocida." }, { status: 400 })
  } catch (error) {
    return fail(error)
  }
}
