// 一小團波源：中間一點，外面三圈用點畫的波紋往外推。信標與島上「你在這裡」都用它。
// 動畫在 styles.css（.source-mark）；減少動態效果時停成三圈靜止的圈。
import { cn } from '@/lib/utils'

export function SourceMark({ size = 28, fast = false, className }: { size?: number; fast?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 24" width={size} height={(size * 24) / 40} data-fast={fast || undefined} className={cn('source-mark', className)}>
      {[0, 1, 2].map((i) => (
        <ellipse key={i} className="ring" cx="20" cy="12" rx="18" ry="7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="0 3.6" strokeLinecap="round" />
      ))}
      <circle cx="20" cy="12" r="2.4" fill="currentColor" />
    </svg>
  )
}

/** 目前那一項底下的三顆點：場上波源的縮小版，慢慢震 */
export function SourceBump({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('source-bump', className)}>
      <i />
      <i />
      <i />
    </span>
  )
}
