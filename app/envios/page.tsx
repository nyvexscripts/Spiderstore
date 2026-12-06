import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Entrega" }

export default function DeliveryPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-36 pb-12">
      <h1 className="font-display text-6xl text-bone">ENTREGA</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-bone/85">
        <p>No hay envío físico. El paquete es un archivo o un comando dentro del juego.</p>
        <p>
          Con Tebex conectado, la entrega ocurre cuando el pago cierra: Tebex ejecuta lo que hayas puesto en el paquete, o manda el enlace del archivo.
        </p>
        <p>
          Sin token, la tienda enseña el catálogo de muestra y un pedido falso para que recorras el lobby. Mira <Link href="/conectar" className="text-gold">Connect</Link> para encender el cobro.
        </p>
      </div>
    </main>
  )
}
