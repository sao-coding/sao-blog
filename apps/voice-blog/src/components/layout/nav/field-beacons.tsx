// 桌機的 nav（階段 3，站主選的「共鳴信標」）：場本身就是 nav。
// 每一區的波源旁邊立一個信標（名字＋頻率），位置由場的引擎每一格投影出來（lib/field/anchors.ts）；
// 滑過信標，那一區的波源亮起來、一圈一圈往外推；點了換頁，場走移動波源的轉場。
// 轉場途中、閱讀時信標淡出（閱讀時場退暗，只剩左下的島）。
// 信標只是給滑鼠的捷徑；鍵盤與讀屏走左下的島（FieldDock），所以這裡不進 tab 順序。
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { subscribeAnchors } from '@/lib/field/anchors'
import { insideClear } from '@/lib/field/clear'
import type { NavZone } from '@/lib/field/zones'
import { useFieldStore } from '@/store/field-store'
import { NavLink } from './nav-parts'
import type { Place } from './place-model'

export function FieldBeacons({ places }: { places: Place[] }) {
  const refs = useRef(new Map<NavZone, HTMLAnchorElement>())
  const setHoveredZone = useFieldStore((s) => s.setHoveredZone)

  useEffect(
    () =>
      subscribeAnchors(({ anchors, moving, clear }) => {
        const reading = useFieldStore.getState().mode === 'reading'
        for (const a of anchors) {
          const el = refs.current.get(a.zone as NavZone)
          if (!el) continue
          // 落在內容欄（字）裡的不出來，免得壓到字；那一區還是能從左下的島去
          const show = a.visible && !moving && !reading && !insideClear(clear ?? null, a.x, a.y, 40)
          // 遠的小一點；位置每一格都會變，直接改 style，不經 React
          const s = Math.min(1.1, Math.max(0.8, 150 / Math.max(1, a.depth)))
          el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${s.toFixed(3)})`
          const v = show ? 'on' : 'off'
          if (el.dataset.show !== v) el.dataset.show = v
        }
      }),
    [],
  )

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 hidden lg:block">
      {places.map((p) => (
        <NavLink
          key={p.zone}
          ref={(el: HTMLAnchorElement | null) => {
            if (el) refs.current.set(p.zone, el)
            else refs.current.delete(p.zone)
          }}
          href={p.href}
          tabIndex={-1}
          data-show="off"
          onMouseEnter={() => setHoveredZone(p.zone)}
          onMouseLeave={() => setHoveredZone(null)}
          className={cn(
            'group absolute top-0 left-0 flex origin-bottom flex-col items-center pb-1 opacity-0 transition-opacity duration-500',
            'data-[show=on]:pointer-events-auto data-[show=on]:opacity-100',
            p.active ? 'text-signal' : 'text-ink-2 hover:text-ink-1',
          )}
        >
          <span className="px-2 text-[13px] font-medium whitespace-nowrap">{p.text}</span>
          <span className={cn('font-mono text-[10px] tabular-nums', p.active ? 'text-signal' : 'text-ink-3 group-hover:text-signal')}>{p.freq.toFixed(1)}</span>
          {/* 從字往下兩顆點，指到波源 */}
          <span className="mt-1 flex flex-col items-center gap-[3px]">
            <i className="size-[2px] rounded-full bg-current opacity-60" />
            <i className="size-[2px] rounded-full bg-current opacity-40" />
          </span>
        </NavLink>
      ))}
    </div>
  )
}
