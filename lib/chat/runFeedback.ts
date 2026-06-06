import type {
  ChatRunFeedback,
  ChatRunFeedbackValue,
  RunTimelineItem,
} from '@/types/chat'

export const getSingleArtifactId = (items?: RunTimelineItem[]): string | null => {
  const artifactIds = (items ?? [])
    .filter(item => item.type === 'artifact' && Boolean(item.artifactId))
    .map(item => item.artifactId as string)

  return artifactIds.length === 1 ? artifactIds[0] : null
}

export const getOptimisticFeedback = (
  current: ChatRunFeedback | null | undefined,
  clickedValue: ChatRunFeedbackValue,
  artifactId: string | null
): ChatRunFeedback | null =>
  current?.value === clickedValue
    ? null
    : {
        value: clickedValue,
        artifactId,
      }
