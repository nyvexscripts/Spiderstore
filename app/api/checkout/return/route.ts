import { NextResponse } from "next/server"
import { checkoutReturnTarget } from "@/lib/cart"

export async function GET(req: Request) {
  try {
    const target = await checkoutReturnTarget()
    return NextResponse.redirect(target.startsWith("http") ? target : new URL(target, req.url))
  } catch {
    return NextResponse.redirect(new URL("/carrito?aviso=auth", req.url))
  }
}
