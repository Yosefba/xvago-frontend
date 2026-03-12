interface HomepageJsonLdProps {
  locale: string
  url: string
  logoUrl: string
}

export function HomepageJsonLd({ locale, url, logoUrl }: HomepageJsonLdProps) {
  const organizationUrl = new URL(url).origin

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Xvago',
    url,
    inLanguage: locale,
  }

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Xvago',
    url: organizationUrl,
    logo: logoUrl,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
    </>
  )
}
