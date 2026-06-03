interface HomepageJsonLdProps {
  locale: string
  url: string
  logoUrl: string
  staysUrl?: string
}

export function HomepageJsonLd({
  locale,
  url,
  logoUrl,
  staysUrl = 'https://stays.xvago.com',
}: HomepageJsonLdProps) {
  const organizationUrl = new URL(url).origin

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Xvago',
    url,
    inLanguage: locale,
    hasPart: {
      '@type': 'WebPage',
      name: 'Hotels',
      url: staysUrl,
    },
  }

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Xvago',
    url: organizationUrl,
    logo: logoUrl,
    sameAs: [staysUrl],
  }

  const siteNavigationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SiteNavigationElement',
    name: 'Hotels',
    url: staysUrl,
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavigationJsonLd) }}
      />
    </>
  )
}
