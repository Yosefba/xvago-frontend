/* eslint-disable @next/next/no-img-element -- Explore image hosts are provider-driven. */
import { ImageIcon } from 'lucide-react'
import type { ExploreAttraction, ExploreImage } from '@/lib/api/explore'
import { normalizeImages } from '../_lib/exploreFormatting'

export function AttractionMedia({
  item,
  images,
}: {
  item: ExploreAttraction
  images: ExploreImage[]
}) {
  if (images.length === 0) {
    return (
      <div className="bg-muted text-muted-foreground flex aspect-[4/3] items-center justify-center">
        <ImageIcon className="h-7 w-7" aria-hidden="true" />
      </div>
    )
  }

  const image = images[0]!
  return (
    <div className="bg-muted relative aspect-[4/3] overflow-hidden">
      <img
        src={image.url}
        alt={image.alt || item.title}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

export function AttractionGallery({ item }: { item: ExploreAttraction }) {
  const images = normalizeImages(item)
  if (images.length === 0) {
    return (
      <div className="bg-muted text-muted-foreground flex aspect-[16/10] items-center justify-center rounded-md sm:aspect-[16/7]">
        <ImageIcon className="h-8 w-8" aria-hidden="true" />
      </div>
    )
  }

  const heroImage = images[0]!
  const sideImages = images.slice(1, 5)
  const hasSideImages = sideImages.length > 0

  return (
    <div className={hasSideImages ? 'grid gap-2 md:grid-cols-[2fr_1fr]' : undefined}>
      <div className="bg-muted overflow-hidden rounded-md">
        <img
          src={heroImage.url}
          alt={heroImage.alt || item.title}
          className="aspect-[16/10] h-full w-full object-cover sm:aspect-[16/9]"
          loading="eager"
          decoding="async"
        />
      </div>
      {hasSideImages ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {sideImages.map((image, index) => (
            <div key={`${image.url}-${index}`} className="bg-muted overflow-hidden rounded-md">
              <img
                src={image.url}
                alt={image.alt || item.title}
                className="aspect-[16/10] h-full w-full object-cover sm:aspect-[16/9]"
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
