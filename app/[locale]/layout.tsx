import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import CoreProviders from '../CoreProviders'

// Ensure all locale-scoped routes run on the Edge runtime
export const runtime = 'edge'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Fetch messages on the server
  const messages = await getMessages({ locale })

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <CoreProviders>{children}</CoreProviders>
    </NextIntlClientProvider>
  )
}
