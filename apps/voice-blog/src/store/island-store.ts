// 手機的島（components/layout/nav/site-island.tsx）每一頁都在；文章頁把「這一篇」的東西放進來，
// 島就多出目錄、蓋印、留言、閱讀進度。離開文章頁時清掉。
import { create } from 'zustand'
import type { TocItem } from '@/types/toc'

export interface IslandArticle {
  postId: string
  readingTime: number
  toc: TocItem[]
  onComment: () => void
}

interface IslandState {
  article: IslandArticle | null
  progress: number
  activeId?: string
  setArticle: (a: IslandArticle | null) => void
  setProgress: (p: number) => void
  setActiveId: (id?: string) => void
}

export const useIslandStore = create<IslandState>((set) => ({
  article: null,
  progress: 0,
  activeId: undefined,
  setArticle: (article) => set({ article, progress: 0, activeId: undefined }),
  setProgress: (progress) => set({ progress }),
  setActiveId: (activeId) => set({ activeId }),
}))
