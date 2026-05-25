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
      <div className="bg-muted text-muted-foreground flex aspect-square items-center justify-center rounded-[22px]">
        <ImageIcon className="h-7 w-7" aria-hidden="true" />
      </div>
    )
  }

  const image = images[0]!
  return (
    <div className="bg-muted relative aspect-square overflow-hidden rounded-[22px]">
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

  if (!hasSideImages) {
    return (
      <div className="bg-muted overflow-hidden rounded-xl">
        <img
          src={heroImage.url}
          alt={heroImage.alt || item.title}
          className="aspect-[16/10] h-full w-full object-cover sm:aspect-[16/7]"
          loading="eager"
          decoding="async"
        />
      </div>
    )
  }

  return (
    <div className="grid overflow-hidden rounded-xl md:aspect-[16/7] md:grid-cols-4 md:grid-rows-2 md:gap-2">
      <div className="bg-muted overflow-hidden md:col-span-2 md:row-span-2">
        <img
          src={heroImage.url}
          alt={heroImage.alt || item.title}
          className="aspect-[16/10] h-full w-full object-cover md:aspect-auto"
          loading="eager"
          decoding="async"
        />
      </div>
      {sideImages.map((image, index) => (
        <div key={`${image.url}-${index}`} className="bg-muted hidden overflow-hidden md:block">
          <img
            src={image.url}
            alt={image.alt || item.title}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
      ))}
    </div>
  )
}
