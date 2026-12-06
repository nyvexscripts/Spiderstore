import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 pt-36 text-center">
      <div>
        <p className="font-script text-3xl text-gold">No está</p>
        <h1 className="font-display text-7xl text-bone">404</h1>
        <p className="mt-2 text-sm text-ash">Esa puerta no existe en el lobby.</p>
        <Button nativeButton={false} render={<Link href="/" />} className="mt-6 h-11 rounded-full px-5 text-[11px] font-bold uppercase tracking-[0.14em]">
          Volver al lobby
        </Button>
      </div>
    </main>
  )
}
