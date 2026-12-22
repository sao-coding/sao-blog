# voice-blog — Claude Code 專案規則

## 概覽

**voice-blog** 是重新設計中的部落格前端（TanStack Start + oRPC + Paraglide，Turborepo/pnpm monorepo 內的 `apps/voice-blog`）。由 `apps/tan-blog` 複製而來，底層（路由、資料、MDX、i18n、ISR、SEO）全部沿用，**畫面層整個重寫**，主題是「乙・共鳴場」：一片常駐的 WebGL 點陣場，每一區是場上的一個波源。

- **換機器或新對話先讀** [`HANDOFF.md`](./HANDOFF.md)（進度、下一步、新機器怎麼跑、站主偏好與設計決策的來龍去脈）
- 計畫與階段：[`VOICE-PLAN.md`](./VOICE-PLAN.md)（一階段一個 session，站主同意才做下一階段；方向不明先文字討論）
- 設計規則：[`DESIGN.md`](./DESIGN.md)（世界觀、三種筆畫、顏色角色；做任何 UI 前先讀）
- 舊文件：`MIGRATION-TDD.md`（tan-blog 遷移 ADR，底層決策仍有效）、`docs/archive/`（舊「墨與水」設計與三遠改造計畫，只供查舊事）
- **不要動 `apps/tan-blog`**（仍在線上）。`routeTree.gen.ts` 是自動生成的，只新增路由檔、不手改。

## 資料夾速查

```
voice-blog/
├── src/
│   ├── routes/            TanStack Router 檔案路由（__root、_layout/（pathless，含 nav；沒有 footer）、login、og、rss/sitemap/robots、api/revalidate）
│   ├── components/        comment/ search/ toc/ mdx/（區塊元件）layout/（nav：dock、島、信標、晝夜語言開關）fab/ …
│   ├── lib/               orpc.ts、mdx/、isr/、og/、seo.ts、content-locale.ts、motion.ts …
│   ├── lib/field/         共鳴場引擎（three.js shader、波源表、鏡頭、轉場、靜態退路）；元件在 components/field/，狀態在 store/field-store.ts
│   ├── store/             zustand
│   ├── paraglide/         自動生成，勿手改
│   └── styles.css         voice-blog 自己的 token（覆蓋 packages/ui 共用主題；不碰 packages/ui/theme.css）
├── messages/              zh-Hant / en / ja
├── demos/                 共鳴場與字型候選的獨立 HTML（`node demos/serve.mjs`，PORT=5589）
├── scripts/check-design.ts
└── docs/archive/          舊設計文件
```

## 指令

```bash
pnpm --filter voice-blog dev        # http://localhost:3005
pnpm --filter voice-blog typecheck  # tsc + check-design
pnpm --filter voice-blog test       # saijiki / motion
pnpm --filter voice-blog build
```

- port **3005**（tan-blog 是 3004）。`apps/server` 的 `CORS_ORIGIN` 要包含 `http://localhost:3005`，瀏覽器端才打得到 API（SSR 不受影響；本機 `.env`／`.env.local` 已加，2026-11-11）；`BLOG_URL` 目前指向 3004，revalidate 通知也只會送到 tan-blog。
- 環境變數用 `@sao-blog/env/tan-blog`（共用套件，名字沿用）。

## 開發規則（沿用 tan-blog）

- **資料層**：oRPC over HTTP → `apps/server`；loader 內用 `getRequestHeaders()` 轉發 cookie。
- **MDX**：伺服器端 `compileMdx` 成 hast JSON，client 端 `<CompiledMdx>` 依元件對照表渲染；新區塊元件先在 `packages/mdx/src/registry.ts` 登記 schema，再加到 `components/mdx/index.tsx`。寫文章用的區塊語法見 `mdx-post-components` skill。
- **i18n**：Paraglide，zh-Hant（base）/ en / ja；新字串同步三語 `messages/*.json`，用 `m.xxx()`。
- **渲染**：文章／日記／專欄詳情頁 SSR + Nitro ISR（`src/lib/isr/*.ts`，`/api/revalidate` 清快取）；列表頁 SSR + 短 TTL。
- **新增路由**：加檔案到 `src/routes/`，dev server 會重新生成 route tree。
- **顏色**：只用 token（`bg-background`、`text-ink-1…5`、`text-signal`、`text-destructive`/`--alert`）。不要寫死顏色或 Tailwind 原色。
- **按讚／留言**：資料邏輯不動；介面字串叫「共鳴」「回聲」（i18n 字串，效果不好再改回）。

## 檢查清單

- [ ] `pnpm --filter voice-blog typecheck` 通過
- [ ] 新字串三語同步
- [ ] 新增的視覺說得出它在場裡是波源、波紋還是干涉（DESIGN.md 第 0 節）
- [ ] 淺色、深色、手機寬度都看過
- [ ] 改了 route／cache headers 時，驗證 SEO meta 與 canonical
