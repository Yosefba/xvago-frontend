import { attractionSections } from '../_lib/exploreConstants'

export function AttractionSectionNav() {
  function scrollToSection(id: string) {
    document
      .getElementById(`attraction-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <nav className="bg-background/95 sticky top-0 z-10 border-b backdrop-blur">
      <div className="flex gap-5 overflow-x-auto">
        {attractionSections.map(section => (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            className="text-muted-foreground hover:border-foreground hover:text-foreground focus-visible:ring-ring h-11 shrink-0 touch-manipulation border-b-2 border-transparent px-1 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            {section.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
