import type { Metadata } from "next"
import { Receipt } from "@/components/receipt"

export const metadata: Metadata = { title: "Gracias" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string; orden?: string }>
}) {
  const params = await searchParams
  return (
    <main>
      <Receipt modo={params.modo} orden={params.orden} />
    </main>
  )
}
