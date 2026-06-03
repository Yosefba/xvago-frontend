import Image from 'next/image'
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
      <Image
        src={image.url}
        alt={image.alt || item.title}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        quality={60}
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        loading="lazy"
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
      <div className="bg-muted relative aspect-[16/10] overflow-hidden rounded-xl sm:aspect-[16/7]">
        <Image
          src={heroImage.url}
          alt={heroImage.alt || item.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          quality={65}
          className="object-cover"
        />
      </div>
    )
  }

  return (
    <div className="grid overflow-hidden rounded-xl md:aspect-[16/7] md:grid-cols-4 md:grid-rows-2 md:gap-2">
      <div className="bg-muted relative aspect-[16/10] overflow-hidden md:col-span-2 md:row-span-2 md:aspect-auto">
        <Image
          src={heroImage.url}
          alt={heroImage.alt || item.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          quality={65}
          className="object-cover"
        />
      </div>
      {sideImages.map((image, index) => (
        <div
          key={`${image.url}-${index}`}
          className="bg-muted relative hidden overflow-hidden md:block"
        >
          <Image
            src={image.url}
            alt={image.alt || item.title}
            fill
            sizes="13vw"
            quality={55}
            className="object-cover"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  )
}
