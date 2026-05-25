export function ExploreSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="flex min-w-0 flex-col rounded-xl">
          <div className="bg-muted aspect-square animate-pulse rounded-[22px]" />
          <div className="mt-3 flex flex-1 flex-col space-y-1.5 px-1 pb-1">
            <div className="bg-muted h-5 w-5/6 animate-pulse rounded" />
            <div className="bg-muted h-4 w-2/3 animate-pulse rounded" />
            <div className="bg-muted h-3 w-20 animate-pulse rounded" />
            <div className="bg-muted h-4 w-3/4 animate-pulse rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="bg-muted aspect-[16/7] animate-pulse rounded-md" />
      <ProductSkeleton />
    </div>
  )
}

export function ProductSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="space-y-3">
          <div className="bg-muted aspect-square animate-pulse rounded-lg md:aspect-[4/5]" />
          <div className="space-y-2">
            <div className="bg-muted h-4 w-5/6 animate-pulse rounded" />
            <div className="bg-muted h-4 w-2/3 animate-pulse rounded" />
            <div className="bg-muted h-4 w-1/2 animate-pulse rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function StateMessage({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-card rounded-lg border p-6 text-center sm:p-8">
      <h2 className="text-lg font-semibold text-pretty">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm text-pretty">{body}</p>
    </div>
  )
}
