import type { Metadata } from "next"

export const metadata: Metadata = { title: "Privacidad" }

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-36 pb-12">
      <h1 className="font-display text-6xl text-bone">PRIVACIDAD</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-bone/85">
        <p>El carrito vive en una cookie httpOnly de este sitio. No guarda tarjetas.</p>
        <p>
          El correo del formulario se queda en el aviso del navegador, salvo que configures NEWSLETTER_WEBHOOK_URL. En ese caso se reenvía a esa dirección y no se archiva aquí.
        </p>
        <p>Los pedidos de muestra se guardan en localStorage de ese navegador. Se borran si la persona limpia los datos del sitio.</p>
        <p>Con Tebex, el checkout y la cuenta del jugador los maneja Tebex bajo su propia política.</p>
      </div>
    </main>
  )
}
