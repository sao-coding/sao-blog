// 收音機面板上的兩組開關：晝｜夜、語言。原本在頁尾，頁尾拿掉後（2026-11-12）放進桌機的 dock 與手機的島。
// 都寫成字，選中的那一個是訊號色。
import { useEffect, useState, type ReactNode } from 'react'
import { m } from '#/paraglide/messages'
import { getLocale, locales, setLocale } from '#/paraglide/runtime'
import { cn } from '@/lib/utils'
import { useTheme } from '@/components/theme-provider'
import { focusRing } from './nav-parts'

/** 語言用自己的文字寫，不翻譯 */
const LOCALE_NAMES: Record<(typeof locales)[number], string> = { 'zh-Hant': '中文', en: 'English', ja: '日本語' }

/** touch：手機的島，字大一點、點的範圍高一點 */
export function StationControls({ touch, className }: { touch?: boolean; className?: string }) {
  const { theme, setTheme } = useTheme()
  // 主題在 <head> 就套用了，伺服器不知道；等 hydration 後才標出選中的那一個
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const locale = getLocale()
  const pick = touch ? 'min-h-11 text-[15px]' : 'min-h-8 text-[13px]'

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-6', className)}>
      <Group label={m.theme_toggle()}>
        <Pick className={pick} on={mounted && theme !== 'dark'} onClick={() => setTheme('light')}>
          {m.theme_day()}
        </Pick>
        <Pick className={pick} on={mounted && theme === 'dark'} onClick={() => setTheme('dark')}>
          {m.theme_night()}
        </Pick>
      </Group>
      <Group label={m.footer_language_label()}>
        {locales.map((l) => (
          <Pick key={l} className={pick} on={l === locale} lang={l} onClick={() => l !== locale && setLocale(l)}>
            {LOCALE_NAMES[l]}
          </Pick>
        ))}
      </Group>
    </div>
  )
}

function Group({ label, children }: { label: string; children: ReactNode[] }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      {children}
    </div>
  )
}

function Pick({
  on,
  lang,
  onClick,
  className,
  children,
}: {
  on: boolean
  lang?: string
  onClick: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      lang={lang}
      aria-pressed={on}
      onClick={onClick}
      className={cn('transition-colors', on ? 'text-signal' : 'text-ink-3 hover:text-ink-1', focusRing, className)}
    >
      {children}
    </button>
  )
}
