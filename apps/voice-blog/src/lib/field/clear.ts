// 字底下的場退開：要讀字的地方，場在那一塊壓暗（DESIGN「內容區要讀字時，場退暗」）。
// 不用每一頁自己標：從 layout 的內容外框（[data-field-content]）往下找「內容欄」——
// 只要那一層幾乎滿版、又只有一個子元素，就再往下一層（PageWithSidebar 的外層、置中的 grid…），
// 停在第一個有寬度限制、或有好幾個子元素的那一層。手機上內容是滿版，就整片退暗。

export interface ClearRect {
  /** 螢幕座標（CSS px），已經裁到畫面裡 */
  x0: number
  y0: number
  x1: number
  y1: number
}

function column(): HTMLElement | null {
  const host = document.querySelector<HTMLElement>('[data-field-content]')
  let el = host?.firstElementChild as HTMLElement | null
  const vw = window.innerWidth
  for (let i = 0; el && i < 4; i++) {
    if (el.getBoundingClientRect().width < vw * 0.92 || el.children.length !== 1) break
    el = el.firstElementChild as HTMLElement | null
  }
  return el
}

/** 目前內容欄在畫面上的範圍；沒有內容、或捲到內容外面了就是 null */
export function measureClear(): ClearRect | null {
  const el = column()
  if (!el) return null
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight
  const y0 = Math.max(0, r.top)
  const y1 = Math.min(vh, r.bottom)
  if (y1 <= y0 || r.width < 1) return null
  return { x0: r.left, y0, x1: r.right, y1 }
}

/** 一點在不在內容欄裡（pad：往外多留一點） */
export function insideClear(c: ClearRect | null, x: number, y: number, pad = 0) {
  return !!c && x > c.x0 - pad && x < c.x1 + pad && y > c.y0 - pad && y < c.y1 + pad
}

/** 字底下的場留多少（0 = 全部藏掉，1 = 不退） */
export const CLEAR_KEEP = 0.55
/** 退開的邊緣多寬（CSS px），軟一點才不會看到一條硬邊 */
export const CLEAR_SOFT = 64
