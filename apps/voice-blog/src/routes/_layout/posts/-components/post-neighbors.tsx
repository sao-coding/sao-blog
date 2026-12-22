// 文末的上一篇／下一篇（照寫的時間：上一篇＝比較舊、下一篇＝比較新），也負責告訴場「正在讀哪一圈」。
// 換篇時場上從這一圈傳一道波紋到那一圈（比較新的在內圈，所以下一篇是往內收）；滑過連結，那一圈先亮。
import { useEffect, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { m } from '#/paraglide/messages'
import { orpc } from '@/lib/orpc'
import { cn } from '@/lib/utils'
import { currentContentLocale } from '@/lib/content-locale'
import { newestFirst, postRings } from '@/lib/field/post-rings'
import { useFieldStore } from '@/store/field-store'
import { focusRing } from '@/components/layout/nav/nav-parts'

export function PostNeighbors({ postId, writtenAt }: { postId: string; writtenAt: Date | string }) {
  const { data } = useQuery(orpc.post.getPosts.queryOptions({ input: { locale: currentContentLocale() } }))
  const posts = data?.status === 'success' ? data.data : undefined

  const view = useMemo(() => {
    if (!posts) return null
    const list = newestFirst(posts)
    const i = list.findIndex((p) => p.id === postId)
    const { rings, count } = postRings(posts)
    return { newer: i > 0 ? list[i - 1] : undefined, older: i >= 0 ? list[i + 1] : undefined, rings, count }
  }, [posts, postId])

  const ring = view?.rings.get(postId) ?? null
  const ringCount = view?.count
  useEffect(() => {
    const field = useFieldStore.getState()
    if (ringCount != null) field.setRingCount(ringCount)
    field.setReading({ zone: 'posts', key: postId, order: new Date(writtenAt).getTime(), ring })
  }, [postId, writtenAt, ring, ringCount])

  if (!view || (!view.newer && !view.older)) return null
  const hover = (id?: string) => useFieldStore.getState().setHoveredRing(id ? (view.rings.get(id) ?? null) : null)

  return (
    <nav aria-label={m.post_neighbors()} className="mt-16 grid gap-3 border-t border-ink-5 pt-6 sm:grid-cols-2">
      {view.older ? (
        <Neighbor post={view.older} label={`← ${m.post_prev()}`} onHover={hover} />
      ) : (
        <span aria-hidden />
      )}
      {view.newer && <Neighbor post={view.newer} label={`${m.post_next()} →`} onHover={hover} end />}
    </nav>
  )
}

function Neighbor({
  post,
  label,
  end,
  onHover,
}: {
  post: { id: string; slug: string; title: string }
  label: string
  end?: boolean
  onHover: (id?: string) => void
}) {
  return (
    <Link
      to="/posts/$slug"
      params={{ slug: post.slug }}
      onMouseEnter={() => onHover(post.id)}
      onMouseLeave={() => onHover()}
      onFocus={() => onHover(post.id)}
      onBlur={() => onHover()}
      className={cn('group flex flex-col gap-1 rounded-lg py-2', end && 'sm:items-end sm:text-right', focusRing)}
    >
      <span className="text-xs text-ink-3">{label}</span>
      <span className="text-ink-1 transition-colors group-hover:text-signal">{post.title}</span>
    </Link>
  )
}
