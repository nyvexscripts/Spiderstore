import { NextResponse } from "next/server"
import { getPlayerSession } from "@/lib/cart"

export const dynamic = "force-dynamic"

export async function GET() {
  const session = await getPlayerSession()
  return NextResponse.json(session)
}
