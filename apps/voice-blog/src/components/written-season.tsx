import { cn } from '@/lib/utils'
import { m } from '#/paraglide/messages'
import { siteTime } from '@/lib/site-time'

// 「寫於 2026-10-08」。日期用站點時區：伺服器（UTC）與讀者瀏覽器時區不同時，SSR 與 hydration 才會是同一天
export function WrittenOn({ date, className }: { date: Date | string; className?: string }) {
  return (
    <span className={cn('font-mono text-xs text-ink-3', className)}>
      {m.written_on({ date: siteTime(date).format('YYYY-MM-DD') })}
    </span>
  )
}
