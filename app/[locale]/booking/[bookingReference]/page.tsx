import BookingConfirmationContent from './BookingConfirmationContent'

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ bookingReference: string }>
}) {
  const { bookingReference } = await params
  return <BookingConfirmationContent bookingReference={bookingReference} />
}
