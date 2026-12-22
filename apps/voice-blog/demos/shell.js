// 三個題材 demo 共用的「網站骨架」：nav、頁面內容、換頁流程、閱讀進度。
// 每個題材只負責畫面（背景、轉場、目錄長相），介面見 createShell 的 theme 參數。

export const PAGES = {
  home: { label: "首頁", en: "Home", kana: "しゅっぱつ", depth: 1, idx: 0 },
  posts: { label: "文章", en: "Posts", kana: "ぶんしょう", depth: 1, idx: 1 },
  notes: { label: "日記", en: "Journal", kana: "にっき", depth: 1, idx: 2 },
  thoughts: { label: "想法", en: "Thoughts", kana: "かんがえ", depth: 1, idx: 3 },
  timeline: { label: "時光", en: "Timeline", kana: "じこう", depth: 1, idx: 4 },
  friends: { label: "友鏈", en: "Friends", kana: "ゆうれん", depth: 1, idx: 5 },
  article: { label: "內頁", en: "Reading", kana: "どくしょ", depth: 3, idx: 1 },
  lost: { label: "404", en: "Not found", kana: "", depth: 1, idx: 6 },
};
export const NAV = ["home", "posts", "notes", "thoughts", "timeline", "friends"];

export const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const ROWS = {
  posts: [
    ["11.02", "重新設計之前，先問自己喜歡什麼", "把舊的設計全部拿掉以後，剩下的才是真正想要的。"],
    ["10.27", "TanStack Start 的路由慣例", "pathless layout 和 route group 怎麼一起用。"],
    ["10.18", "在瀏覽器裡寫一支會乾的毛筆", "筆毛、飛白與墨的濃淡。"],
    ["09.30", "把三種語言放進設計裡", "英文字串通常比中文長兩三倍。"],
    ["09.12", "NAS 上的部署流程", "沒有原始碼的機器怎麼更新。"],
  ],
  notes: [
    ["11.04", "下雨的週一", "通勤的電車上把一篇文章寫完了。"],
    ["11.01", "十一月", "天氣突然變冷。"],
    ["10.29", "整理房間", "找到一本很久以前的畫冊。"],
    ["10.24", "晚上的散步", "河邊的風很大。"],
    ["10.20", "什麼都沒做的一天", "也是一種休息。"],
  ],
  thoughts: [
    ["11.05", "", "好的設計不是加上去的東西，是拿掉之後還在的東西。"],
    ["11.03", "", "今天的雲很低。"],
    ["10.31", "", "想做一個自己每天都想打開的網站。"],
    ["10.26", "", "動畫裡的天空總是比現實好看一點。"],
    ["10.21", "", "等車的時候最適合想事情。"],
  ],
  timeline: [
    ["2026", "重新設計第三輪", "打掉重練。"],
    ["2026", "搬到 TanStack Start", "從 Next.js 遷移過來。"],
    ["2025", "第一個 MDX 部落格", "開始寫文章。"],
    ["2024", "架了 NAS", "所有服務自己管。"],
    ["2023", "第一行程式", "一切的開始。"],
  ],
  friends: [
    ["宙と木", "koimsurai.com", "一個宇宙主題的站。"],
    ["小明的筆記", "example.com", "寫前端與攝影。"],
    ["夜行列車", "example.org", "鐵道旅行紀錄。"],
    ["雲の観測所", "example.net", "每天拍一張天空。"],
    ["你的名字", "—", "申請友鏈 →"],
  ],
};

const PARA = [
  "這一次決定不再修修補補。舊的設計裡每一樣東西單獨看都說得通，放在一起卻像是從六個不同的地方搬來的。問題不在哪一個元件，而在沒有一個世界能回答所有的問題。",
  "所以先從題材開始：找一個自己願意長期鑽研的東西，再用它去回答網站上每一個地方——讀者在哪裡、換頁是什麼、載入是什麼、留言是什麼。答不出來的，就不要放。",
  "字彙越少，越能替設計者做決定。新的元素出現時，只要問它屬於哪一種筆畫；說不出來，就代表它不屬於這裡。",
  "豐富感不一定來自更多的東西。一個有深度的空間、一段會帶人移動的轉場，比十種裝飾更讓人想留下來。",
];

export const ARTICLE = {
  title: "從零開始重新設計一個部落格",
  meta: "2026-11-05　立冬前兩天　約 6 分鐘",
  sections: [
    { h: "先知道自己要什麼", p: [PARA[0], PARA[1], PARA[3]] },
    { h: "做出選擇，也接受代價", p: [PARA[3], PARA[0], PARA[2]] },
    { h: "決定鏡頭", p: [PARA[1], PARA[2], PARA[3], PARA[0]] },
    { h: "用減法收斂", p: [PARA[2], PARA[0], PARA[1]] },
    { h: "說不出哪裡不對的時候", p: [PARA[3], PARA[1], PARA[2], PARA[0]] },
  ],
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function direction(from, to) {
  const a = PAGES[from];
  const b = PAGES[to];
  if (b.depth > a.depth) return "down";
  if (b.depth < a.depth) return "up";
  return b.idx > a.idx ? "right" : "left";
}

function timeNow() {
  const h = new Date().getHours();
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 16) return "day";
  if (h >= 16 && h < 19) return "dusk";
  return "night";
}

const TIMES = [
  ["dawn", "晨"],
  ["day", "晝"],
  ["dusk", "昏"],
  ["night", "夜"],
];

/**
 * theme = {
 *   mount({header, main, footer})        // 可選：在骨架上加東西
 *   travel(from, to, dir) => Promise      // 換頁的演出；dir: right|left|down|up
 *   skip()                                // 讀者在演出中按了、捲了、按鍵：直接到結果
 *   setTime(name)                         // dawn|day|dusk|night
 *   renderToc(aside, titles)              // 內頁目錄的長相
 *   onRead(f, progress)                   // f = 讀到第幾節（含小數），progress 0..1
 *   arrived(page)                         // 新頁內容出現後
 * }
 */
export function createShell(theme) {
  const header = document.createElement("header");
  header.className = "site-head";
  header.innerHTML = `
    <a class="brand" href="#" data-go="home">唯一</a>
    <nav>${NAV.map((k) => `<a href="#" data-go="${k}">${PAGES[k].label}</a>`).join("")}</nav>`;
  const main = document.createElement("main");
  main.className = "page";
  const footer = document.createElement("footer");
  footer.className = "site-foot";
  footer.innerHTML = `
    <a href="./index.html">← demo 索引</a>
    <span class="times">${TIMES.map(([k, l]) => `<button data-time="${k}">${l}</button>`).join("")}</span>`;
  document.body.append(header, main, footer);
  theme.mount?.({ header, main, footer });

  let current = "home";
  let backTo = "posts";
  let busy = false;

  const setTime = (t) => {
    document.body.dataset.time = t;
    footer.querySelectorAll("[data-time]").forEach((b) => b.classList.toggle("on", b.dataset.time === t));
    theme.setTime?.(t);
  };
  setTime(timeNow());
  footer.addEventListener("click", (e) => {
    const b = e.target.closest("[data-time]");
    if (b) setTime(b.dataset.time);
  });

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-go]");
    if (!a) return;
    e.preventDefault();
    go(a.dataset.go);
  });
  // 演出中一按、一捲、一按鍵就跳到結果
  const skip = () => busy && theme.skip?.();
  addEventListener("wheel", skip, { passive: true });
  addEventListener("keydown", skip);
  addEventListener("pointerdown", (e) => {
    if (!e.target.closest("[data-go]")) skip();
  });

  async function go(to) {
    if (busy) return skip();
    if (to === current) return;
    busy = true;
    const from = current;
    const dir = direction(from, to);
    if (to === "article") backTo = from;
    header.querySelectorAll("[data-go]").forEach((a) => a.classList.toggle("on", a.dataset.go === to));
    main.classList.add("leaving");
    await wait(prefersReduced ? 0 : 220);
    main.innerHTML = "";
    main.scrollTop = 0;
    document.body.dataset.page = to;
    await theme.travel(from, to, dir);
    current = to;
    render(to);
    main.classList.remove("leaving");
    theme.arrived?.(to);
    busy = false;
  }

  function render(page) {
    const p = PAGES[page];
    if (page === "home") {
      main.innerHTML = `
        <section class="hero">
          <h1 style="--i:0">唯一</h1>
          <p style="--i:1">寫程式，也寫字。</p>
          <p style="--i:2">把喜歡的東西慢慢做好。</p>
          <ul class="social" style="--i:3"><li>GitHub</li><li>X</li><li>RSS</li></ul>
          <p class="latest" style="--i:4">最近：<a href="#" data-go="article">從零開始重新設計一個部落格</a></p>
        </section>`;
      return;
    }
    if (page === "article") {
      main.innerHTML = `
        <div class="reading-wrap">
          <article class="reading">
            <a class="back" href="#" data-go="${backTo}" style="--i:0">← ${PAGES[backTo].label}</a>
            <h1 style="--i:1">${ARTICLE.title}</h1>
            <p class="meta" style="--i:2">${ARTICLE.meta}</p>
            ${ARTICLE.sections
              .map((s, i) => `<section data-sec="${i}" style="--i:${3 + i}"><h2>${s.h}</h2>${s.p.map((t) => `<p>${t}</p>`).join("")}</section>`)
              .join("")}
          </article>
          <aside class="toc"></aside>
        </div>`;
      const aside = main.querySelector(".toc");
      const titles = ARTICLE.sections.map((s) => s.h);
      if (theme.renderToc) theme.renderToc(aside, titles);
      else aside.innerHTML = `<ol>${titles.map((t) => `<li>${t}</li>`).join("")}</ol>`;
      trackReading();
      return;
    }
    if (page === "lost") {
      main.innerHTML = `
        <section class="hero lost">
          <h1 style="--i:0">404</h1>
          <p style="--i:1">這裡什麼都沒有。</p>
          <p class="latest" style="--i:2"><a href="#" data-go="home">回到首頁</a></p>
        </section>`;
      return;
    }
    const rows = ROWS[page];
    main.innerHTML = `
      <section class="list">
        <h1 style="--i:0">${p.label}<small>${p.en}</small></h1>
        <ol>${rows
          .map(
            ([d, t, x], i) => `
          <li style="--i:${i + 1}"><a href="#" data-go="article">
            <span class="date">${d}</span>
            ${t ? `<span class="title">${t}</span>` : ""}
            <span class="excerpt">${x}</span>
          </a></li>`,
          )
          .join("")}</ol>
      </section>`;
  }

  function trackReading() {
    const secs = [...main.querySelectorAll("[data-sec]")];
    const update = () => {
      const top = main.scrollTop + main.clientHeight * 0.3;
      let f = 0;
      for (let i = 0; i < secs.length; i++) {
        const a = secs[i].offsetTop;
        const b = i + 1 < secs.length ? secs[i + 1].offsetTop : a + secs[i].offsetHeight;
        if (top >= a) f = i + Math.min(1, (top - a) / Math.max(1, b - a));
      }
      const max = main.scrollHeight - main.clientHeight;
      theme.onRead?.(f, max > 0 ? main.scrollTop / max : 0);
    };
    main.onscroll = update;
    update();
  }

  render("home");
  header.querySelector('[data-go="home"].brand')?.classList.remove("on");
  header.querySelector('nav [data-go="home"]').classList.add("on");
  document.body.dataset.page = "home";
  theme.arrived?.("home");
  return { go };
}

// ---- 小工具 ----
export function hash(i, j = 0) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul((j | 0) + 1013, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const hex = (c) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** 把一組顏色（hex）慢慢混到另一組 */
export function palette(initial) {
  const cur = Object.fromEntries(Object.entries(initial).map(([k, v]) => [k, typeof v === "string" ? hex(v) : v]));
  let target = { ...cur };
  return {
    c: cur,
    set(p) {
      target = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === "string" ? hex(v) : v]));
    },
    step(dt) {
      const t = 1 - Math.exp(-dt * 2.5);
      for (const k in target) {
        const a = cur[k];
        const b = target[k];
        if (Array.isArray(b)) cur[k] = mix(a, b, t);
        else cur[k] = a + (b - a) * t;
      }
    },
  };
}
