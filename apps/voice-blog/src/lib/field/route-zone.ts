// 路由 ↔ 區（VOICE-PLAN 第 4 節）。內頁是所屬區的「閱讀」模式。
// 回傳 null：這條路徑不認得（呼叫的人在載完之後當成 404 → lost）。新增路由時這裡要跟著加。

import type { FieldPlace } from './zones'

const LOCALE_PREFIX = /^\/(?:en|ja)(?=\/|$)/

export function placeForPath(pathname: string): FieldPlace | null {
  const path = pathname.replace(LOCALE_PREFIX, '').replace(/\/+$/, '') || '/'
  const [, first = '', second] = path.split('/')
  switch (first) {
    case '':
      return { zone: 'home', mode: 'map' }
    case 'posts':
      return { zone: 'posts', mode: second ? 'reading' : 'list' }
    case 'categories':
      return { zone: 'posts', mode: 'list' } // 分類：先算文章區（子頻道待設計）
    case 'notes':
      // /notes/topics/* 是專欄列表，/notes/$id 是日記內頁
      return { zone: 'notes', mode: second && second !== 'topics' ? 'reading' : 'list' }
    case 'thinking':
      return { zone: 'thoughts', mode: 'list' }
    case 'timeline':
      return { zone: 'timeline', mode: 'list' }
    case 'friends':
    case 'fcircle': // 朋友圈：從遠方傳來的波，先算友鏈區
      return { zone: 'friends', mode: 'list' }
    case 'login':
    case 'editor-preview':
      return { zone: 'home', mode: 'map' }
    default:
      return null
  }
}
