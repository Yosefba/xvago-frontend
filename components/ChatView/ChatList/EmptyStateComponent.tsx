'use client'
import { MessageSquare } from 'lucide-react'
import { useTranslations } from 'next-intl'

export default function EmptyStateComponent() {
  const t = useTranslations()

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <MessageSquare className="text-muted-foreground/40 mb-4 h-12 w-12" strokeWidth={1.5} />
      <h3 className="text-foreground/80 mb-1.5 text-sm font-medium">
        {t('chatList.emptyStateTitle')}
      </h3>
      <p className="text-muted-foreground/60 text-xs">{t('chatList.emptyStateDescription')}</p>
    </div>
  )
}
