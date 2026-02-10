import { ChatView } from '@/components/ChatView/ChatView'
import { getPopularDestinations } from '@/lib/api/destinations'

type HomePageProps = {
  params: Promise<{ locale: string }>
}

export default async function Home({ params }: HomePageProps) {
  const { locale } = await params
  const popularDestinations = await getPopularDestinations(locale).catch(() => null)

  return <ChatView initialPopularDestinations={popularDestinations} />
}
