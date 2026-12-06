/**
 * Marca, redes y reglas de la tienda.
 * Cámbialo aquí. Los secretos (token de Tebex) van en variables de entorno, no en este archivo.
 */
export const storeConfig = {
  name: "Spider",
  mark: "STORE",
  script: "Bite back.",
  lede: "FiveM category: weapons, maps, emotes, gear and packs for your server.",
  logoSrc: "/brand/spider-store-logo.png",
  cityLine: "",
  phone: "",
  supportEmail: "",
  discordUrl: "",
  instagramUrl: "",
  youtubeUrl: "",
  tiktokUrl: "",
  currency: "USD",
  /**
   * Todas las categorías de Tebex caen en FiveM salvo que mapees otra puerta aquí.
   */
  categoryWorlds: {} as Record<string, "fivem">,
}

export const navItems = [{ href: "/fivem", label: "FIVEM" }] as const
