import type { RunItemDeltaPayload } from '@/lib/api/utils'
import type { RunTimelineItem } from '@/types/chat'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

export const readRunItemText = (content: RunTimelineItem['content']): string => {
  if (typeof content === 'string') return content
  if (isRecord(content) && typeof content.text === 'string') return content.text
  return ''
}

const writeRunItemText = (
  content: RunTimelineItem['content'],
  text: string
): RunTimelineItem['content'] => (isRecord(content) ? { ...content, text } : { text })

export const sortRunItems = (items: RunTimelineItem[]): RunTimelineItem[] =>
  [...items].sort((a, b) => (a.seq !== b.seq ? a.seq - b.seq : a.id.localeCompare(b.id)))

export const mergeRunItem = (
  currentItems: RunTimelineItem[] | undefined,
  nextItem: RunTimelineItem
): RunTimelineItem[] => {
  const withoutExisting = (currentItems ?? []).filter(item => item.id !== nextItem.id)
  return sortRunItems([...withoutExisting, nextItem])
}

export const applyRunItemDelta = (
  currentItems: RunTimelineItem[] | undefined,
  delta: RunItemDeltaPayload,
  updatedAt = new Date().toISOString()
): RunTimelineItem[] | null => {
  const items = currentItems ?? []
  const index = items.findIndex(item => item.id === delta.itemId)
  if (index < 0) return null

  const nextItems = [...items]
  const item = nextItems[index]
  const content =
    delta.type === 'assistant_text'
      ? writeRunItemText(item.content, readRunItemText(item.content) + (delta.delta ?? ''))
      : (delta.content ?? item.content)

  nextItems[index] = {
    ...item,
    type: delta.type,
    seq: delta.seq ?? item.seq,
    content,
    updatedAt,
  }

  return sortRunItems(nextItems)
}

export const buildAssistantTextContent = (items: RunTimelineItem[]): string =>
  sortRunItems(items)
    .filter(item => item.type === 'assistant_text')
    .map(item => readRunItemText(item.content))
    .filter(Boolean)
    .join('\n\n')
