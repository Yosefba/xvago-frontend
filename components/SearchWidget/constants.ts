import type { SizeConfig, WidgetSize } from './types'

export const SIZE_CONFIGS: Record<Exclude<WidgetSize, 'mobile-compact'>, SizeConfig> = {
  large: {
    height: 60,
    showIcons: true,
    showCaptions: true,
    fontSize: '0.9rem',
    captionFontSize: '0.65rem',
    iconSize: 16,
    padding: 2,
    borderRadius: 6,
    searchButtonSize: 48,
    tabFlexRatios: { destination: 1.8, dates: 1, guests: 1 },
  },
  medium: {
    height: 60,
    showIcons: false,
    showCaptions: true,
    fontSize: '0.85rem',
    captionFontSize: '0.8rem',
    iconSize: 14,
    padding: 2,
    borderRadius: 8,
    searchButtonSize: 40,
    tabFlexRatios: { destination: 1.5, dates: 1, guests: 1 },
  },
  compact: {
    height: 40,
    showIcons: false,
    showCaptions: false,
    fontSize: '0.8rem',
    captionFontSize: '0.6rem',
    iconSize: 14,
    padding: 1,
    borderRadius: 2.5,
    searchButtonSize: 36,
    tabFlexRatios: { destination: 1.2, dates: 1, guests: 1 },
  },
}

export const DROPDOWN_WIDTHS: Record<0 | 1 | 2, { min: string; max: string }> = {
  0: {
    min: 'min(360px, calc(100vw - 64px))',
    max: 'min(520px, calc(100vw - 32px))',
  },
  1: {
    min: 'min(560px, calc(100vw - 64px))',
    max: 'min(760px, calc(100vw - 32px))',
  },
  2: {
    min: 'min(360px, calc(100vw - 64px))',
    max: 'min(520px, calc(100vw - 32px))',
  },
}

export const CONTAINER_MAX_WIDTHS: Record<Exclude<WidgetSize, 'mobile-compact'>, string> = {
  large: 'max-w-screen-md sm:max-w-screen-lg',
  medium: 'max-w-screen-sm sm:max-w-screen-md',
  compact: 'max-w-screen-sm',
}
