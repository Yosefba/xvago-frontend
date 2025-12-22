'use client'

import React, { useState, useMemo } from 'react'
import {
  DollarSign,
  Bed,
  Baby,
  Plane,
  FileText,
  Bell,
  ChevronDown,
  Wifi,
  UtensilsCrossed,
  PawPrint,
  Car,
  CreditCard,
  Clock,
} from 'lucide-react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Icon mapping for policy types
const iconMap = {
  deposit: DollarSign,
  internet: Wifi,
  meal: UtensilsCrossed,
  children_meal: UtensilsCrossed,
  extra_bed: Bed,
  cot: Bed,
  pets: PawPrint,
  shuttle: Plane,
  parking: Car,
  children: Baby,
  visa: FileText,
  no_show: Bell,
  add_fee: CreditCard,
  check_in_check_out: Clock,
}

interface Policy {
  type: string
  description: string
}

interface ProcessedMetapolicies {
  hasAnyPolicies: boolean
  policies: Policy[]
}

interface HotelMetapoliciesProps {
  metapolicies: ProcessedMetapolicies
  extraInfo?: string | Record<string, unknown>
}

const INITIAL_GROUPS_TO_SHOW = 3

const HotelMetapolicies: React.FC<HotelMetapoliciesProps> = ({ metapolicies, extraInfo }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  // Group policies by type - moved before early return to avoid conditional hook
  const groupedPolicies = useMemo(() => {
    if (!metapolicies?.hasAnyPolicies || !metapolicies.policies?.length) {
      return []
    }
    const groups = new Map<string, string[]>()

    metapolicies.policies.forEach(policy => {
      const existing = groups.get(policy.type) || []
      existing.push(policy.description)
      groups.set(policy.type, existing)
    })

    return Array.from(groups.entries()).map(([type, descriptions]) => ({
      type,
      descriptions,
    }))
  }, [metapolicies?.hasAnyPolicies, metapolicies.policies])

  if (!metapolicies?.hasAnyPolicies || !metapolicies.policies?.length) {
    return null
  }

  const totalGroups = groupedPolicies.length
  const shouldShowExpandButton = totalGroups > INITIAL_GROUPS_TO_SHOW
  const displayedGroups =
    shouldShowExpandButton && !isExpanded
      ? groupedPolicies.slice(0, INITIAL_GROUPS_TO_SHOW)
      : groupedPolicies

  // Format type for display
  const formatType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.split('_').join(' ').slice(1)
  }

  // Get icon component for type
  const getIcon = (type: string) => {
    const IconComponent = iconMap[type as keyof typeof iconMap] || FileText
    return <IconComponent size={20} />
  }

  // Bold numbers and currency codes in text
  const formatDescription = (text: string) => {
    const parts = text.split(/(\d+\.?\d*\s*[A-Z]{3})/g)
    return (
      <>
        {parts.map((part, i) => {
          if (/\d+\.?\d*\s*[A-Z]{3}/.test(part)) {
            return (
              <span key={i} className="font-semibold">
                {part}
              </span>
            )
          }
          return part
        })}
      </>
    )
  }

  // Simple markdown components for extraInfo
  const markdownComponents = {
    p: ({ children }: { children?: React.ReactNode }) => (
      <p className="text-foreground mb-3 text-sm leading-relaxed last:mb-0 sm:mb-3.5">{children}</p>
    ),
    h1: ({ children }: { children?: React.ReactNode }) => (
      <h1 className="text-foreground mt-8 mb-4 text-2xl font-semibold sm:mt-10 sm:mb-5">
        {children}
      </h1>
    ),
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 className="text-foreground mt-7 mb-3 text-xl font-semibold sm:mt-8 sm:mb-4">
        {children}
      </h2>
    ),
    h3: ({ children }: { children?: React.ReactNode }) => (
      <h3 className="text-foreground mt-6 mb-3 text-lg font-semibold sm:mt-7 sm:mb-3.5">
        {children}
      </h3>
    ),
    ul: ({ children }: { children?: React.ReactNode }) => (
      <ul className="text-foreground my-3 list-inside list-disc space-y-2 text-sm sm:my-3.5 sm:space-y-2.5">
        {children}
      </ul>
    ),
    ol: ({ children }: { children?: React.ReactNode }) => (
      <ol className="text-foreground my-3 list-inside list-decimal space-y-2 text-sm sm:my-3.5 sm:space-y-2.5">
        {children}
      </ol>
    ),
    li: ({ children }: { children?: React.ReactNode }) => (
      <li className="text-foreground text-sm leading-relaxed">{children}</li>
    ),
    strong: ({ children }: { children?: React.ReactNode }) => (
      <strong className="text-foreground font-semibold">{children}</strong>
    ),
    em: ({ children }: { children?: React.ReactNode }) => <em className="italic">{children}</em>,
    a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-2 transition-opacity hover:opacity-80"
      >
        {children}
      </a>
    ),
    code: ({ inline, children }: { inline?: boolean; children?: React.ReactNode }) =>
      inline ? (
        <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
          {children}
        </code>
      ) : (
        <code className="bg-muted text-foreground my-3 block overflow-x-auto rounded p-3 font-mono text-xs sm:my-3.5">
          {children}
        </code>
      ),
    pre: ({ children }: { children?: React.ReactNode }) => (
      <pre className="bg-muted text-foreground my-3 overflow-x-auto rounded p-4 font-mono text-xs sm:my-3.5">
        {children}
      </pre>
    ),
  }

  return (
    <section className="bg-card text-card-foreground flex h-full flex-col rounded-[60px] border p-8">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-foreground text-lg font-semibold tracking-tight">Hotel Policies</p>
        </div>
      </div>

      <div className="flex-1 space-y-10 pt-2">
        {displayedGroups.map((group, groupIndex) => (
          <div
            key={group.type}
            className={cn(groupIndex > 0 && 'border-border border-t pt-8 sm:pt-10')}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="text-primary bg-primary/10 flex h-9 w-9 items-center justify-center rounded-full">
                {getIcon(group.type)}
              </div>
              <h3 className="text-primary text-base leading-tight font-semibold">
                {formatType(group.type)}
              </h3>
            </div>

            <div className="space-y-4 sm:space-y-5">
              {group.descriptions.map((description, descIndex) => (
                <p key={descIndex} className="text-foreground text-sm leading-relaxed">
                  {formatDescription(description.charAt(0).toUpperCase() + description.slice(1))}
                </p>
              ))}
            </div>
          </div>
        ))}

        {extraInfo && (
          <div className="border-border border-t pt-8 sm:pt-10">
            <div className="mb-4 flex items-center gap-3">
              <div className="text-primary bg-primary/10 flex h-9 w-9 items-center justify-center rounded-full">
                {getIcon('additional_info')}
              </div>
              <h3 className="text-primary text-base leading-tight font-semibold">
                Additional Information
              </h3>
            </div>

            {typeof extraInfo === 'string' ? (
              <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                <ReactMarkdown
                  components={markdownComponents}
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {extraInfo}
                </ReactMarkdown>
              </div>
            ) : (
              <pre className="text-foreground bg-muted rounded-lg p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                {JSON.stringify(extraInfo, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>

      {shouldShowExpandButton && (
        <div className="mt-10 flex items-center justify-center sm:mt-12">
          <Button
            onClick={() => setIsExpanded(!isExpanded)}
            variant="outline"
            className="flex items-center gap-2 border px-6 py-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
          >
            {isExpanded
              ? 'Show less'
              : `Show ${totalGroups - INITIAL_GROUPS_TO_SHOW} more ${
                  totalGroups - INITIAL_GROUPS_TO_SHOW === 1 ? 'category' : 'categories'
                }`}
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
              className="flex h-[18px] items-center"
            >
              <ChevronDown size={18} strokeWidth={2.5} />
            </motion.div>
          </Button>
        </div>
      )}
    </section>
  )
}

export default HotelMetapolicies
