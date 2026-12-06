import { HomeLobby } from "@/components/home-lobby"
import { getCatalog } from "@/lib/catalog"

export default async function HomePage() {
  const catalog = await getCatalog()
  return (
    <main>
      <HomeLobby catalog={catalog} />
    </main>
  )
}
