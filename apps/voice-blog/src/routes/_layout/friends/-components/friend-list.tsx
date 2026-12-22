import { useState } from 'react'
import type { InferClientOutputs } from '@orpc/client'
import dayjs from 'dayjs'
import type { client } from '@/lib/orpc'
import { m } from '#/paraglide/messages'

type RouterOutputs = InferClientOutputs<typeof client>
export type FriendItem = RouterOutputs['friend']['getFriends']['data'][number]

export const hostOf = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** 圓頭像：平時淡一點，滑過透出原色；載好之前（外站可能很慢）或載不到，寫站名首字 */
export function FriendAvatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  const [broken, setBroken] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const show = src && !broken
  return (
    <span
      className={`friend-avatar relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-ink-4 bg-background font-display text-ink-2 ${className ?? ''}`}
    >
      {!(show && loaded) && <span aria-hidden>{[...name][0] ?? '・'}</span>}
      {show && (
        <img
          src={src}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setBroken(true)}
          // 伺服器畫的頁面：圖可能在 hydrate 之前就載入完或失敗，onLoad／onError 不會再觸發
          ref={(img) => {
            if (!img?.complete) return
            if (img.naturalWidth === 0) setBroken(true)
            else setLoaded(true)
          }}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  )
}

// 友鏈名單（階段 1：素的格子；階段 5 變成遠方的波源）。

export function FriendList({ items, apply }: { items: FriendItem[]; group?: string; apply?: boolean }) {
  const beadClass = 'friend relative flex flex-col items-center px-1 text-center'

  return (
    <div className="@container">
      <div className="relative">
        <ul className="relative grid grid-cols-2 gap-x-3 gap-y-14 pt-4 @2xl:grid-cols-3 @2xl:gap-y-16">
          {items.map((friend) => (
            <li key={friend.id} data-enter className={beadClass}>
              <a href={friend.url} target="_blank" rel="noopener noreferrer" className="friend-link flex flex-col items-center gap-2.5">
                <FriendAvatar name={friend.name} src={friend.avatar} className="size-12 text-lg @2xl:size-14 @2xl:text-xl" />
                <span className="friend-name font-display text-base leading-snug text-balance break-words text-ink-1 @2xl:text-lg">
                  {friend.name}
                </span>
              </a>
              {/* 窄版：直接寫在站名下面 */}
              <p className="mt-1 line-clamp-2 text-xs leading-snug text-ink-3 @2xl:hidden">{friend.description || hostOf(friend.url)}</p>
              {/* 寬版：滑過或鍵盤移到時浮出的小卡 */}
              <div className="friend-pop absolute top-full left-1/2 z-20 mt-2 hidden w-64 -translate-x-1/2 rounded-lg border border-ink-5 bg-background px-4 py-3 text-left @2xl:block">
                <p className="font-mono text-xs text-ink-3">{hostOf(friend.url)}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{friend.description || m.friends_no_description()}</p>
                {friend.latest && (
                  <a
                    href={friend.latest.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-baseline gap-2 border-t border-ink-5 pt-2 text-xs text-ink-3 transition-colors hover:text-signal"
                  >
                    <span className="shrink-0 font-display">{m.friends_latest()}</span>
                    <span className="min-w-0 truncate text-ink-2">{friend.latest.title}</span>
                    {friend.latest.publishedAt && (
                      <time dateTime={dayjs(friend.latest.publishedAt).toISOString()} className="shrink-0 tabular-nums">
                        {dayjs(friend.latest.publishedAt).format('MM-DD')}
                      </time>
                    )}
                  </a>
                )}
              </div>
            </li>
          ))}
          {apply && (
            <li data-enter className={beadClass}>
              <a href="#apply" className="friend-link flex flex-col items-center gap-2.5">
                <span className="friend-avatar size-12 rounded-full border border-dashed border-ink-4 bg-background @2xl:size-14" />
                <span className="friend-name font-display text-base text-ink-3 @2xl:text-lg">{m.friends_offer_preview()} ↓</span>
              </a>
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}

