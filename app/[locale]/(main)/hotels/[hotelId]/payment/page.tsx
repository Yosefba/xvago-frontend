import PaymentPageContent from './PaymentPageContent'

interface PaymentPageProps {
  params: Promise<{ hotelId: string }>
  searchParams: Promise<{ rateHash?: string; currency?: string }>
}

export default async function PaymentPage({ params, searchParams }: PaymentPageProps) {
  const { hotelId } = await params
  const { rateHash } = await searchParams

  return <PaymentPageContent hotelSlug={hotelId} rateHash={rateHash ?? null} />
}
