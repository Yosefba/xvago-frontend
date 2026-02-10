import CSRDestinationPageContent from './CSRDestinationPageContent'

/**
 * CSR Destination Search Page
 * Client-side rendered page for interactive searches from SearchPreviewWidget
 * No server-side data fetching - all data loaded via React Query
 */
export default async function CSRDestinationSearchPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <CSRDestinationPageContent slug={slug} />
}
