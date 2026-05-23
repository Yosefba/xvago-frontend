import type { Metadata } from 'next'
import ExploreClient from './ExploreClient'

export const metadata: Metadata = {
  title: 'Explore | Xvago',
  description: 'Discover things to do, stays, restaurants, events, and travel guides.',
}

export default function ExplorePage() {
  return <ExploreClient />
}
