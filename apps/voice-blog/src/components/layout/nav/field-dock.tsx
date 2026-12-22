// 桌機左下的島：平常只是一顆「目前頻率」（一小團波源＋頻率＋區名）。
// 點開往上長出完整清單：六區＋各自的頻率，目前那一區底下展開子項目（分類、專欄、朋友圈）。
// 給鍵盤、讀屏、還有鏡頭看不到某一區時用；閱讀時信標淡出，也只剩這顆。
// 文章頁的目錄、蓋印、留言在桌機已經有頁邊的閱讀區塊，這裡不重複。
import { useEffect, useRef, useState } from 'react'
import { ChevronUpIcon } from 'lucide-react'
import { m } from '#/paraglide/messages'
import { cn } from '@/lib/utils'
import { subscribeAnchors } from '@/lib/field/anchors'
import { ZONES } from '@/lib/field/zones'
import { useFieldStore } from '@/store/field-store'
import { NavLink, focusRing } from './nav-parts'
import type { Place } from './place-model'
import { SourceMark } from './source-mark'
import { StationControls } from './station-controls'

/** 場正在走轉場（島上的波源跟著加快） */
export function useFieldMoving() {
  const [moving, setMoving] = useState(false)
  useEffect(() => subscribeAnchors((f) => setMoving(f.moving)), [])
  return moving
}

export function FieldDock({ places }: { places: Place[] }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const moving = useFieldMoving()
  const here = places.find((p) => p.active)
  const lost = useFieldStore((s) => s.zone === 'lost')
  const setHoveredZone = useFieldStore((s) => s.setHoveredZone)
  const loading = useFieldStore((s) => s.loading)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const freq = here ? here.freq : lost ? ZONES.lost.freq : null
  const name = here ? here.text : lost ? m.nav_lost() : null

  return (
    <div ref={box} className="fixed bottom-8 left-8 z-40 hidden flex-col items-start gap-2.5 lg:flex">
      {open && (
        <div className="w-60 rounded-2xl border border-ink-5 bg-background p-2">
        <nav aria-label={m.nav_main()}>
          <ul>
            {places.map((p) => (
              <li key={p.key}>
                <NavLink
                  href={p.href}
                  aria-current={p.active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHoveredZone(p.zone)}
                  onMouseLeave={() => setHoveredZone(null)}
                  onFocus={() => setHoveredZone(p.zone)}
                  onBlur={() => setHoveredZone(null)}
                  className={cn(
                    'flex min-h-10 items-center justify-between rounded-lg px-3 text-sm transition-colors hover:bg-ink-5/40',
                    p.active ? 'text-signal' : 'text-ink-2 hover:text-ink-1',
                    focusRing,
                  )}
                >
                  <span>{p.text}</span>
                  <span className="font-mono text-xs tabular-nums">{p.freq.toFixed(1)}</span>
                </NavLink>
                {p.active && p.children.length > 0 && (
                  <ul className="mb-1 ml-3 border-l border-ink-5 pl-2">
                    {p.children.map((c) => (
                      <li key={c.href}>
                        <NavLink
                          href={c.href}
                          aria-current={c.active ? 'page' : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            'flex min-h-8 items-center justify-between rounded-md px-2 text-[13px] transition-colors hover:bg-ink-5/40',
                            c.active ? 'text-signal' : c.more ? 'text-ink-3 hover:text-ink-1' : 'text-ink-2 hover:text-ink-1',
                            focusRing,
                          )}
                        >
                          <span className="truncate">{c.text}</span>
                          {c.count != null && <span className="font-mono text-[11px] text-ink-3 tabular-nums">{c.count}</span>}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        {/* 面板最下面：晝｜夜、語言（原本在頁尾） */}
        <StationControls className="mt-1 border-t border-ink-5 px-3 pt-1.5" />
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label={name ? m.nav_island({ name }) : m.nav_zones()}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex h-12 items-center gap-2.5 rounded-full border border-ink-5 bg-background pr-4 pl-2 text-ink-1 transition-colors hover:border-ink-4',
          focusRing,
        )}
      >
        <SourceMark size={32} fast={moving} className={lost && !here ? 'text-destructive' : undefined} />
        {freq != null && <b data-tuning={loading || undefined} className={cn('font-mono text-lg font-medium tabular-nums', lost && !here ? 'text-destructive' : 'text-signal')}>{freq.toFixed(1)}</b>}
        <span className="text-[13px]">{name ?? m.nav_zones()}</span>
        <ChevronUpIcon aria-hidden className={cn('size-3.5 text-ink-3 transition-transform', !open && 'rotate-180')} />
      </button>
    </div>
  )
}
