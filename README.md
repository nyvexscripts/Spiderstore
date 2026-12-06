# Spider Store

Tienda FiveM (Next.js) con catálogo Tebex, login Ident, carrito y checkout.

Sin `TEBEX_PUBLIC_TOKEN` muestra datos de muestra. El cupón `SPIDER` aplica 10% solo en modo muestra.

## Local

```bash
npm install
cp .env.example .env.local
# Rellena TEBEX_PUBLIC_TOKEN (y opcional TEBEX_PRIVATE_KEY, SITE_URL)
npm run dev
```

Abre `http://localhost:3000`.

## Subir a Vercel

1. Sube este repo a GitHub (o GitLab / Bitbucket).
2. En [vercel.com](https://vercel.com) → **Add New…** → **Project** → importa el repo.
3. Framework: **Next.js** (Vercel lo detecta). Build: `npm run build`. Output: default.
4. En **Environment Variables** agrega:

| Name | Value | Environments |
| --- | --- | --- |
| `TEBEX_PUBLIC_TOKEN` | tu token público Tebex | Production, Preview |
| `TEBEX_PRIVATE_KEY` | tu private key (opcional) | Production, Preview |
| `SITE_URL` | `https://tu-dominio.vercel.app` o tu dominio custom | Production |
| `NEWSLETTER_WEBHOOK_URL` | webhook del newsletter (opcional) | Production |

5. **Deploy**.
6. Si cambias de dominio, actualiza `SITE_URL` y vuelve a desplegar (Tebex usa esa URL para volver del login y del pago).

### Dominio custom

Vercel → Project → **Settings** → **Domains** → añade tu dominio. Luego pon el mismo `https://…` en `SITE_URL`.

## Marca

Edita `store.config.ts` y reemplaza `public/brand/spider-store-logo.png`.

## Tebex

Los paquetes no viven en este repo: salen de Tebex Headless con el token. Categorías de la tienda: WEAPONS, MAPS, EMOTES, GEAR, ICE, PROP FASHION, AURA, BUNDLES.
