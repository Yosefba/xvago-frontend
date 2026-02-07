import { ChatView } from '@/components/ChatView/ChatView'
import { getPopularDestinations } from '@/lib/api/destinations'

export default async function Home() {
  const popularDestinations = await getPopularDestinations().catch(() => null)

  return <ChatView initialPopularDestinations={popularDestinations} />
}
