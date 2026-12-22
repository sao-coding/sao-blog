// 手機的島（階段 3）：原本只在文章頁的「閱讀島」，改成每一頁都在，兼做 nav。
// 一個形狀在幾種樣子之間變形，不另開視窗（2026-11-02 站主定的做法，沿用）：
//   dot    右下一個圓點＝目前那一區的波源（一小團點＋頻率）；文章頁外面一圈是讀到哪裡
//   bar    一般頁：六區一排（目前那一項底下三顆點在震）＋回到頂端
//          文章頁：這一篇｜目錄｜蓋印｜留言｜頻率（換台）｜回到頂端
//   zones  完整清單：六區＋頻率，目前那一區底下展開子項目（分類、專欄、朋友圈）；最下面是晝｜夜、語言（原本在頁尾）
//   toc    文章目錄（讀到的那節訊號色）
//   me     「這一篇」：閱讀時間、進度、蓋印的讀者
// 選了另一區：收回圓點，從圓點打一個脈衝到場上，場接著走移動波源的轉場。
// 變形的時間照 lib/motion.ts；點外面、按 Esc、往下捲一段就收回圓點。
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Transition } from 'motion/react'
import { ArrowUpIcon, ListIcon, MessageSquareTextIcon, SlidersHorizontalIcon } from 'lucide-react'
import { m } from '#/paraglide/messages'
import { cn } from '@/lib/utils'
import { DURATION, EASE } from '@/lib/motion'
import { ZONES } from '@/lib/field/zones'
import { springScrollToTop } from '@/hooks/use-page-scroll'
import type { TocItem } from '@/types/toc'
import { useFieldStore } from '@/store/field-store'
import { useIslandStore, type IslandArticle } from '@/store/island-store'
import { ReaderSeals, StampButton } from '@/components/post-reading/stamp'
import { useStamps, type Reader } from '@/components/post-reading/use-stamps'
import { ProgressLine } from '@/components/post-reading/reading-panel'
import { NavLink } from './nav-parts'
import type { Place } from './place-model'
import { SourceBump, SourceMark } from './source-mark'
import { useFieldMoving } from './field-dock'
import { StationControls } from './station-controls'

type View = 'dot' | 'bar' | 'zones' | 'toc' | 'me'

const RING = 2 * Math.PI * 23

function flatToc(items: TocItem[], depth = 0): { item: TocItem; depth: number }[] {
  return items.flatMap((item) => [{ item, depth }, ...flatToc(item.children ?? [], depth + 1)])
}

export function SiteIsland({ places }: { places: Place[] }) {
  const article = useIslandStore((s) => s.article)
  // 換一篇文章（或離開文章頁）時 key 換掉，島回到圓點
  return <Island key={article?.postId ?? 'site'} places={places} article={article} />
}

function Island({ places, article }: { places: Place[]; article: IslandArticle | null }) {
  const [view, setView] = useState<View>('dot')
  const progress = useIslandStore((s) => s.progress)
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLButtonElement>(null)
  const moving = useFieldMoving()
  const here = places.find((p) => p.active)
  const lost = useFieldStore((s) => s.zone === 'lost')
  const loading = useFieldStore((s) => s.loading)
  const freq = here ? here.freq : lost ? ZONES.lost.freq : null

  // 收回要快、乾脆：外框用 out 曲線，新內容不等外框（沿用閱讀島調好的時間）
  const rank = view === 'dot' ? 0 : view === 'bar' ? 1 : 2
  const prevRank = useRef(rank)
  const shrinking = rank < prevRank.current
  useEffect(() => {
    prevRank.current = rank
  }, [rank])
  const shape: Transition = reduce
    ? { duration: DURATION.out / 1000 }
    : shrinking
      ? { duration: 0.28, ease: [...EASE.out] as [number, number, number, number] }
      : { duration: 0.44, ease: [...EASE.move] as [number, number, number, number] }
  const inner: Transition = {
    duration: shrinking ? 0.2 : DURATION.in / 1000,
    ease: [...EASE.out] as [number, number, number, number],
    delay: reduce ? 0 : shrinking ? 0.04 : 0.12,
  }
  const leave: Transition = { duration: 0.16 }

  // 點外面、按 Esc、往下捲一段：收回圓點
  useEffect(() => {
    if (view === 'dot') return
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setView('dot')
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setView('dot')
    const y0 = window.scrollY
    const onScroll = () => {
      if (view !== 'toc' && view !== 'zones' && Math.abs(window.scrollY - y0) > 120) setView('dot')
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [view])

  /** 選了某一區：收回圓點，從圓點打一個脈衝到場上 */
  const picked = (p?: Place) => {
    setView('dot')
    if (!p || p.active) return
    const r = (dotRef.current ?? box.current)?.getBoundingClientRect()
    if (r) useFieldStore.getState().pulse({ clientX: r.right - 25, clientY: r.bottom - 25, amp: 2.4 })
  }

  const top = () => {
    setView('dot')
    springScrollToTop()
  }

  const jump = (id: string) => {
    setView('dot')
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const radius = view === 'dot' || view === 'bar' ? 26 : 18

  // 外框的寬高直接補間到內容的自然大小（+2 是髮絲線框）；不用 layout（縮小時圓角會被拉成矩形）
  const content = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => {
    const el = content.current
    if (!el) return
    const measure = () => setSize({ w: el.offsetWidth + 2, h: el.offsetHeight + 2 })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const dotLabel = here ? m.nav_island({ name: here.text }) : lost ? m.nav_island({ name: m.nav_lost() }) : m.nav_zones()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-end px-4 lg:hidden">
      <motion.div
        ref={box}
        transition={shape}
        initial={false}
        animate={size ? { width: size.w, height: size.h, borderRadius: radius } : { borderRadius: radius }}
        className="pointer-events-auto relative overflow-hidden border border-ink-5 bg-background"
      >
        <div ref={content} className="relative w-max">
          <AnimatePresence mode="popLayout" initial={false}>
            {view === 'dot' && (
              <motion.button
                ref={dotRef}
                key="dot"
                type="button"
                onClick={() => setView('bar')}
                aria-label={dotLabel}
                aria-expanded={false}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, transition: inner }}
                exit={{ opacity: 0, scale: 0.8, transition: leave }}
                className="relative flex size-[50px] flex-col items-center justify-center gap-0.5"
              >
                {article && (
                  <svg aria-hidden viewBox="0 0 52 52" className="absolute inset-0 size-full -rotate-90">
                    <circle cx="26" cy="26" r="23" fill="none" stroke="var(--ink-2)" strokeWidth="2" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - progress)} />
                  </svg>
                )}
                <SourceMark size={26} fast={moving} className={cn('mt-1', lost && !here && 'text-destructive')} />
                {freq != null && <span data-tuning={loading || undefined} className="font-mono text-[10px] leading-none text-ink-2 tabular-nums">{freq.toFixed(1)}</span>}
              </motion.button>
            )}

            {view === 'bar' && !article && (
              <motion.nav
                key="bar"
                aria-label={m.nav_main()}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0, transition: inner }}
                exit={{ opacity: 0, transition: leave }}
                className="no-scrollbar flex h-[50px] max-w-[calc(100vw-2rem-2px)] items-center overflow-x-auto pr-1 pl-1.5"
              >
                {places.map((p) => (
                  <NavLink
                    key={p.key}
                    href={p.href}
                    aria-current={p.active ? 'page' : undefined}
                    onClick={(e) => {
                      // 已經在這一區、底下有子項目：點它展開完整清單
                      if (p.active && p.children.length > 0) {
                        e.preventDefault()
                        setView('zones')
                      } else picked(p)
                    }}
                    className={cn(
                      'flex h-[46px] min-w-11 shrink-0 flex-col items-center justify-center gap-1 px-1.5 text-[13px] font-medium transition-colors',
                      p.active ? 'text-signal' : 'text-ink-2 active:text-signal',
                    )}
                  >
                    <span className="whitespace-nowrap">{p.text}</span>
                    <SourceBump className={p.active ? '' : 'invisible'} />
                  </NavLink>
                ))}
                {/* 完整清單＋晝夜、語言 */}
                <IslandButton label={m.nav_more()} onClick={() => setView('zones')}>
                  <SlidersHorizontalIcon className="size-[18px]" />
                </IslandButton>
                <IslandButton label={m.fab_back_to_top()} onClick={top}>
                  <ArrowUpIcon className="size-[18px]" />
                </IslandButton>
              </motion.nav>
            )}

            {view === 'bar' && article && (
              <motion.div
                key="bar-article"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0, transition: inner }}
                exit={{ opacity: 0, transition: leave }}
                className="flex h-[50px] items-center gap-0.5 pr-1.5 pl-1"
              >
                <ArticleTools article={article} progress={progress} onView={setView} onDone={() => setView('dot')} />
                <IslandButton label={m.nav_switch()} onClick={() => setView('zones')} className="w-auto px-2">
                  <span className="font-mono text-[13px] text-signal tabular-nums">{freq?.toFixed(1) ?? m.nav_switch()}</span>
                </IslandButton>
                <IslandButton label={m.fab_back_to_top()} onClick={top}>
                  <ArrowUpIcon className="size-[18px]" />
                </IslandButton>
              </motion.div>
            )}

            {view === 'zones' && (
              <Panel key="zones" title={m.nav_zones()} onBack={() => setView('bar')} transition={inner}>
                <nav aria-label={m.nav_main()}>
                  <ul className="no-scrollbar max-h-[60dvh] overflow-y-auto">
                    {places.map((p) => (
                      <li key={p.key}>
                        <NavLink
                          href={p.href}
                          aria-current={p.active ? 'page' : undefined}
                          onClick={() => picked(p)}
                          className={cn('flex min-h-11 items-center justify-between text-[15px]', p.active ? 'text-signal' : 'text-ink-1')}
                        >
                          <span>{p.text}</span>
                          <span className="font-mono text-xs tabular-nums">{p.freq.toFixed(1)}</span>
                        </NavLink>
                        {p.active && p.children.length > 0 && (
                          <ul className="mb-2 ml-1 border-l border-ink-5 pl-3">
                            {p.children.map((c) => (
                              <li key={c.href}>
                                <NavLink
                                  href={c.href}
                                  aria-current={c.active ? 'page' : undefined}
                                  onClick={() => picked()}
                                  className={cn('flex min-h-10 items-center justify-between text-sm', c.active ? 'text-signal' : c.more ? 'text-ink-3' : 'text-ink-2')}
                                >
                                  <span className="truncate">{c.text}</span>
                                  {c.count != null && <span className="font-mono text-xs text-ink-3 tabular-nums">{c.count}</span>}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
                <StationControls touch className="mt-3 border-t border-ink-5 pt-2" />
              </Panel>
            )}

            {view === 'toc' && article && (
              <Panel key="toc" title={m.reading_toc()} onBack={() => setView('bar')} transition={inner}>
                <TocList toc={article.toc} onJump={jump} />
              </Panel>
            )}

            {view === 'me' && article && (
              <Panel key="me" title={m.reading_about()} onBack={() => setView('bar')} transition={inner}>
                <AboutPost article={article} progress={progress} />
              </Panel>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

/** 文章頁工具列的前半：這一篇｜目錄｜蓋印｜留言 */
function ArticleTools({
  article,
  progress,
  onView,
  onDone,
}: {
  article: IslandArticle
  progress: number
  onView: (v: View) => void
  onDone: () => void
}) {
  const { state, me, toggle } = useStamps(article.postId)
  return (
    <>
      <IslandButton label={m.reading_about()} onClick={() => onView('me')} className="size-[42px]">
        <Face me={me} progress={progress} />
      </IslandButton>
      {article.toc.length > 0 && (
        <IslandButton label={m.reading_toc()} onClick={() => onView('toc')}>
          <ListIcon className="size-5" />
        </IslandButton>
      )}
      {state && me && (
        <IslandButton label={state.liked ? m.stamp_undo() : m.stamp_do()} onClick={toggle} pressed={state.liked}>
          <span className={cn('island-stamp', state.liked && 'island-stamp-on')}>{m.stamp_glyph()}</span>
        </IslandButton>
      )}
      <IslandButton
        label={m.comment_section_title()}
        onClick={() => {
          onDone()
          article.onComment()
        }}
      >
        <MessageSquareTextIcon className="size-5" />
      </IslandButton>
    </>
  )
}

function TocList({ toc, onJump }: { toc: TocItem[]; onJump: (id: string) => void }) {
  const activeId = useIslandStore((s) => s.activeId)
  return (
    <ol className="no-scrollbar max-h-[55dvh] space-y-2.5 overflow-y-auto pb-1">
      {flatToc(toc).map(({ item, depth }) => {
        const id = item.href?.slice(1)
        return (
          <li key={item.href ?? item.value} style={{ paddingLeft: `${depth * 0.9}rem` }}>
            <button
              type="button"
              onClick={() => id && onJump(id)}
              className={cn(
                'text-left text-[15px] leading-snug transition-colors',
                id === activeId ? 'text-signal' : depth === 0 ? 'text-ink-1' : 'text-ink-2',
              )}
            >
              {item.value}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function AboutPost({ article, progress }: { article: IslandArticle; progress: number }) {
  const { state, me, toggle } = useStamps(article.postId)
  const minutes = Math.max(1, Math.round(article.readingTime))
  return (
    <div className="space-y-5 text-sm text-ink-3">
      {me?.name && <p className="text-ink-2">{me.name}</p>}
      <div>
        <p className="mb-2 flex justify-between tabular-nums">
          <span>{m.reading_minutes({ count: String(minutes) })}</span>
          <span>{Math.round(progress * 100)}%</span>
        </p>
        <ProgressLine progress={progress} />
      </div>
      {state && (
        <div className="flex items-start gap-3">
          <StampButton state={state} me={me} onToggle={toggle} />
          <div className="min-w-0 pt-0.5">
            <p className="tabular-nums">{m.stamp_count({ count: String(state.likes) })}</p>
            <ReaderSeals readers={state.readers.filter((r) => r.id !== me?.id || !state.liked)} size={22} className="mt-1.5" />
          </div>
        </div>
      )}
    </div>
  )
}

/** 「這一篇」按鈕的臉：登入是自己的頭像，訪客是讀到幾 % */
function Face({ me, progress }: { me: Reader | null; progress: number }) {
  return me?.image ? (
    <img
      src={me.image}
      alt=""
      referrerPolicy="no-referrer"
      className="absolute top-1/2 left-1/2 size-[34px] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover"
    />
  ) : (
    <span className="absolute inset-0 flex items-center justify-center font-mono text-xs text-ink-2 tabular-nums">
      {Math.round(progress * 100)}
    </span>
  )
}

function IslandButton({
  label,
  onClick,
  pressed,
  className,
  children,
}: {
  label: string
  onClick: () => void
  pressed?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn('relative flex size-10 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors active:text-signal', className)}
    >
      {children}
    </button>
  )
}

function Panel({
  title,
  onBack,
  transition,
  children,
}: {
  title: string
  onBack: () => void
  transition: Transition
  children: ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition }}
      exit={{ opacity: 0, transition: { duration: 0.16 } }}
      className="w-[min(calc(100vw-2rem-2px),28rem)] px-5 pt-3 pb-5 font-display"
    >
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={onBack} className="text-sm text-ink-3 transition-colors active:text-signal">
          ‹ {title}
        </button>
      </div>
      {children}
    </motion.div>
  )
}
