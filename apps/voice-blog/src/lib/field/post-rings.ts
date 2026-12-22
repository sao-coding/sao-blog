// 文章 ↔ 場上的圈：一篇一圈，照「最新」排（最新在最內圈），置頂的不算圈。
// 文章列表（滑過哪一篇哪一圈亮）與文章頁（正在讀的那一圈、上一篇／下一篇的波紋）共用。
import { RING_MAX, ringOf } from './zones'

type PostLike = { id: string; pin: boolean; createdAt: Date | string }

const time = (d: Date | string) => new Date(d).getTime()

/** 由新到舊 */
export const newestFirst = <T extends PostLike>(posts: T[]) => [...posts].sort((a, b) => time(b.createdAt) - time(a.createdAt))

/** 每一篇對到哪一圈，與場上要畫幾圈 */
export function postRings(posts: PostLike[]) {
  const free = newestFirst(posts.filter((p) => !p.pin))
  return { rings: new Map(free.map((p, i) => [p.id, ringOf(i)])), count: Math.min(RING_MAX, free.length) }
}
