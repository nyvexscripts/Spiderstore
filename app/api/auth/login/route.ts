import { NextResponse } from "next/server"
import { beginLogin, ShopError } from "@/lib/cart"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  try {
    const result = await beginLogin(req)
    if (result.already) {
      return NextResponse.redirect(new URL("/cuenta?ok=1", req.url))
    }
    if (!result.url) {
      return NextResponse.redirect(new URL("/cuenta?aviso=auth", req.url))
    }
    return NextResponse.redirect(result.url)
  } catch (error) {
    const message =
      error instanceof ShopError ? error.message : "No pude abrir el login de Tebex."
    return NextResponse.redirect(new URL(`/cuenta?aviso=${encodeURIComponent(message)}`, req.url))
  }
}
