'use client'

import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import dayjs from 'dayjs'
import type { InferClientOutputs } from '@orpc/client'
import type { client } from '@/lib/orpc'
import { getLocale } from '#/paraglide/runtime'
import { m } from '#/paraglide/messages'
import { FriendAvatar } from '../../friends/-components/friend-list'

type RouterOutputs = InferClientOutputs<typeof client>
export type FriendCircleData = RouterOutputs['friend']['getCircle']['data']
type CircleArticle = FriendCircleData['articles'][number]

const PAGE = 30

// 朋友圈（階段 1：素的清單；階段 5 變成從遠方傳來的波）。資料來自別人的 feed，只渲染純文字。

/** 「2 小時前」「3 天前」；一個月以上寫日期 */
function ago(published: string | null | undefined) {
  if (!published) return ''
  const d = dayjs(published)
  const rtf = new Intl.RelativeTimeFormat(getLocale(), { numeric: 'auto' })
  const mins = dayjs().diff(d, 'minute')
  if (mins < 60) return rtf.format(-Math.max(1, mins), 'minute')
  if (mins < 60 * 24) return rtf.format(-Math.floor(mins / 60), 'hour')
  if (mins < 60 * 24 * 30) return rtf.format(-Math.floor(mins / 60 / 24), 'day')
  return d.year() === dayjs().year() ? d.format('MM-DD') : d.format('YYYY-MM-DD')
}

export function CircleFeed({ data, author }: { data: FriendCircleData; author?: string }) {
  const [shown, setShown] = useState(PAGE)
  const navigate = useNavigate()

  // 下拉選單只列有文章的朋友，依文章數排序
  const authors = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of data.articles) counts.set(a.author, (counts.get(a.author) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1])
  }, [data.articles])

  const filtered = author ? data.articles.filter((a) => a.author === author) : data.articles
  const items = filtered.slice(0, shown)

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="font-display text-sm text-ink-3 tabular-nums">{m.fcircle_count({ count: String(filtered.length) })}</p>
        <label className="relative">
          <span className="sr-only">{m.fcircle_filter()}</span>
          <select
            value={author ?? ''}
            onChange={(e) => navigate({ to: '/fcircle', search: e.target.value ? { author: e.target.value } : {} })}
            className="circle-select max-w-[14rem] cursor-pointer appearance-none truncate rounded-full border border-ink-5 bg-transparent py-1.5 pr-8 pl-4 font-display text-sm text-ink-1"
          >
            <option value="">{m.fcircle_all_friends()}</option>
            {authors.map(([name, count]) => (
              <option key={name} value={name}>
                {name}（{count}）
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-ink-3">
            ▾
          </span>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="my-16 text-center font-display text-ink-3">{m.fcircle_empty()}</p>
      ) : (
        <Timeline items={items} />
      )}

      {shown < filtered.length && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="cursor-pointer font-display text-ink-2 underline decoration-signal decoration-1 underline-offset-[6px] transition-colors hover:text-signal"
          >
            {m.fcircle_more()} ↓
          </button>
        </div>
      )}
    </div>
  )
}

function Timeline({ items }: { items: CircleArticle[] }) {
  return (
    <div className="relative">
      <ol className="relative">
        {items.map((a, i) => (
          <li
            key={a.link}
            data-enter
            className="circle-row group relative grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-3 py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-5"
          >
            <FriendAvatar name={a.author} src={a.avatar} className="size-12 text-lg sm:size-14 sm:text-xl" />
            <div className="min-w-0 border-ink-5">
              <p className="font-display text-lg leading-snug text-ink-1">{a.author}</p>
              <a
                href={a.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 line-clamp-2 leading-snug text-ink-2 transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-signal"
              >
                《{a.title}》
              </a>
              {/* 窄版：時間寫在標題下面 */}
              <time dateTime={a.published ?? undefined} className="mt-1 block text-xs text-ink-3 tabular-nums sm:hidden">
                {ago(a.published)}
              </time>
            </div>
            <time dateTime={a.published ?? undefined} className="hidden self-start pt-0.5 text-sm text-ink-3 tabular-nums sm:block">
              {ago(a.published)}
            </time>
            {/* 列之間的髮絲線：從頭像那一欄開始，不壓到墨線 */}
            {i > 0 && <span aria-hidden className="absolute top-0 right-0 left-0 h-px bg-ink-5" />}
          </li>
        ))}
      </ol>
    </div>
  )
}
