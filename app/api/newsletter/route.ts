export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: string } | null
  const email = body?.email?.trim().toLowerCase() ?? ""
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Ese correo no sirve." }, { status: 400 })
  }

  const hook = process.env.NEWSLETTER_WEBHOOK_URL?.trim()
  if (!hook) {
    return Response.json({ ok: true, mode: "demo" })
  }

  let target: URL
  try {
    target = new URL(hook)
  } catch {
    return Response.json({ error: "El webhook de la lista no es una URL." }, { status: 500 })
  }
  if (target.protocol !== "https:") {
    return Response.json({ error: "El webhook de la lista tiene que ser https." }, { status: 500 })
  }

  const sent = await fetch(target, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, source: "nyvex-lobby" }),
  })
  if (!sent.ok) {
    return Response.json({ error: "La lista no aceptó el correo." }, { status: 502 })
  }
  return Response.json({ ok: true, mode: "live" })
}
