import { LegalMarkdownViewer } from '@/components/Legal/LegalMarkdownViewer'
import { Metadata } from 'next'
import { getCloudflareContext } from '@opennextjs/cloudflare'

export const metadata: Metadata = {
  title: 'Privacy Policy | Xvago',
  description:
    'Read our Privacy Policy to understand how we collect, use, and protect your personal information.',
}

const PRIVACY_POLICY_ASSET_PATH = '/legal/privacy-policy.md'

async function loadPrivacyPolicyFromAssets(): Promise<string> {
  const { env } = await getCloudflareContext({ async: true })

  if (!env.ASSETS) {
    throw new Error('Cloudflare ASSETS binding is not available')
  }

  const response = await env.ASSETS.fetch(new URL(PRIVACY_POLICY_ASSET_PATH, 'https://assets.local'))

  if (!response.ok) {
    throw new Error(`Failed to load privacy policy asset (${response.status})`)
  }

  return response.text()
}

export default async function PrivacyPolicyPage() {
  const content = await loadPrivacyPolicyFromAssets()

  return <LegalMarkdownViewer content={content} />
}
