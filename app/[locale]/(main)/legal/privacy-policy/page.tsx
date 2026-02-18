import { promises as fs } from 'fs'
import path from 'path'
import { LegalMarkdownViewer } from '@/components/Legal/LegalMarkdownViewer'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy | Xvago',
  description:
    'Read our Privacy Policy to understand how we collect, use, and protect your personal information.',
}

export default async function PrivacyPolicyPage() {
  const privacyPolicyPath = path.join(process.cwd(), 'public/legal/privacy-policy.md')
  const content = await fs.readFile(privacyPolicyPath, 'utf8')

  return <LegalMarkdownViewer content={content} />
}
