import { NextResponse } from "next/server"
import { getPlayerSession } from "@/lib/cart"

export const dynamic = "force-dynamic"

/** After Tebex Ident login, land back on the account page. */
export async function GET(req: Request) {
  const session = await getPlayerSession()
  const url = new URL(session.username ? "/cuenta?ok=1" : "/cuenta?aviso=auth", req.url)
  return NextResponse.redirect(url)
}
