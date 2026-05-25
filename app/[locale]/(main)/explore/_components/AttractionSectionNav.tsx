import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { attractionSections } from '../_lib/exploreConstants'

export function AttractionSectionNav({
  scrollRootRef,
  sectionKey,
  variant = 'desktop',
}: {
  scrollRootRef?: RefObject<HTMLElement | null>
  sectionKey?: string
  variant?: 'desktop' | 'mobile'
}) {
  const navRef = useRef<HTMLElement>(null)
  const [activeSectionId, setActiveSectionId] = useState<string | undefined>(
    attractionSections[0]?.id
  )

  const getSections = useCallback(() => {
    const scrollRoot = scrollRootRef?.current
    if (!scrollRoot) return []

    return attractionSections
      .map(section => document.getElementById(`attraction-${section.id}`))
      .filter((section): section is HTMLElement => Boolean(section) && scrollRoot.contains(section))
  }, [scrollRootRef])

  const getSectionTop = useCallback(
    (section: HTMLElement) => {
      const scrollRoot = scrollRootRef?.current
      if (!scrollRoot) return 0

      return (
        section.getBoundingClientRect().top -
        scrollRoot.getBoundingClientRect().top +
        scrollRoot.scrollTop
      )
    },
    [scrollRootRef]
  )

  const updateActiveSection = useCallback(() => {
    const scrollRoot = scrollRootRef?.current
    if (!scrollRoot) return

    const sections = getSections()
    if (sections.length === 0) return

    if (scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 2) {
      setActiveSectionId(sections.at(-1)?.id.replace('attraction-', ''))
      return
    }

    const navOffset = variant === 'mobile' ? (navRef.current?.offsetHeight ?? 0) + 8 : 16
    const activeLine = scrollRoot.scrollTop + navOffset
    const activeSection = sections.reduce((current, section) => {
      return getSectionTop(section) <= activeLine ? section : current
    }, sections[0])

    setActiveSectionId(activeSection.id.replace('attraction-', ''))
  }, [getSectionTop, getSections, scrollRootRef, variant])

  useEffect(() => {
    const scrollRoot = scrollRootRef?.current
    if (!scrollRoot) return

    let frameId = 0
    const requestUpdate = () => {
      if (frameId) return
      frameId = window.requestAnimationFrame(() => {
        frameId = 0
        updateActiveSection()
      })
    }

    const resizeObserver = new ResizeObserver(requestUpdate)
    getSections().forEach(section => resizeObserver.observe(section))

    requestUpdate()
    scrollRoot.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId)
      }
      resizeObserver.disconnect()
      scrollRoot.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [getSections, scrollRootRef, sectionKey, updateActiveSection])

  function scrollToSection(id: string) {
    const scrollRoot = scrollRootRef?.current
    const target = document.getElementById(`attraction-${id}`)

    if (!scrollRoot || !target || !scrollRoot.contains(target)) return

    const navOffset = variant === 'mobile' ? (navRef.current?.offsetHeight ?? 0) + 8 : 0
    const scrollTop = getSectionTop(target) - navOffset

    setActiveSectionId(id)
    scrollRoot.scrollTo({ top: Math.max(0, scrollTop), behavior: 'smooth' })
  }

  return (
    <nav
      ref={navRef}
      className={`bg-background/95 z-10 border-b backdrop-blur ${
        variant === 'mobile' ? 'sticky top-0 [-webkit-tap-highlight-color:transparent]' : ''
      }`}
    >
      <div className="flex gap-5 overflow-x-auto px-4 md:px-6">
        {attractionSections.map(section => (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            aria-current={activeSectionId === section.id ? 'true' : undefined}
            className={`h-11 shrink-0 touch-manipulation border-b-2 px-1 text-sm font-medium transition-colors focus-visible:outline-none ${
              activeSectionId === section.id
                ? 'border-foreground text-foreground'
                : 'text-muted-foreground border-transparent'
            } ${
              variant === 'desktop'
                ? 'hover:border-foreground hover:text-foreground focus-visible:ring-ring focus-visible:ring-2'
                : 'active:text-foreground focus-visible:text-foreground'
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
