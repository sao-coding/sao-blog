# 改造計畫：三遠

把 tan-blog 改成 [`DESIGN.md`](DESIGN.md) 描述的樣子：遠是江山、中是庭、近是信箋。
這份是**執行順序與進度**，設計本身以 DESIGN.md 為準；兩份衝突時改這份。

起草：2026-10-26

## 原則

- **先驗證再鋪開**：庭是新東西，先只做文章列表一頁的原型，看過覺得對了再套到其他頁。
- **每一階段都能單獨上線**：不開長壽分支；每階段一個（或幾個）PR，做完網站照常可用。
- **既有的先不動**：3D 夜航、墨暈開場、展卷、信箋都已經在跑，只補不拆。
- **字層不因比喻改版**：任何一階段都不改列表、文章的資訊結構。

## 現況盤點

| 項目 | 現況 | 目標 |
|---|---|---|
| 首頁畫層 | `InkLandscape`（3D 夜航＋`SeasonParticles`） | 保留，補水中鳥居（遣水移到階段 6 的推近時才畫） |
| 文章頁 | `LetterPaper`、`LetterSignature`、`WrittenOn` | 保留（近景已到位） |
| 開場／換頁 | `ink-intro`、`post-transitions`（展卷／收卷／翻頁）、`ink-progress` | 保留，另加列表之間的暈染與首頁推近 |
| 列表頁畫層 | 沒有 | 庭（各頁一隅） |
| 違反「紙與墨」的樣式 | 漸層、粗陰影、Tailwind 原色，約十處（見階段 1）；毛玻璃已統一為 `.glass` / `.glass-strong` | 清掉（毛玻璃保留） |
| 新舊的表現 | 只有文字日期 | 標題墨色乾濕 |

---

## 階段 0：基礎

讓後面每一階段都有共用的東西可以叫。

- [x] `src/lib/season-spec.ts`：純函式、只有數字
  - `inkDryness(publishedAt, now)` → `'wet' | 'dry' | 'faded'`（這個節氣／今年／更早）
  - `rakePattern(termIndex)` → 二十四種耙紋之一（先定 4–6 種，其餘輪替）
  - `mossTone(season)`、`mistDensity(termIndex)`
  - 單元測試：節氣邊界（立春換年、冬至）、站主時區
- [x] `scripts/check-design.ts` ＋ `pnpm check:design`：擋掉 `backdrop-blur`、`bg-gradient-*`、`shadow-lg/xl`、Tailwind 原色（`zinc-`、`neutral-` 等），`components/ui/` 與白名單除外；先只警告，階段 1 清完再改成會失敗
- [x] 加進 `typecheck` 同一條 CI／pre-commit

**完成條件**：測試通過；`check:design` 列得出階段 1 的清單。

> 完成（2026-10-26）：`pnpm test`（node --test）、`pnpm check:design`、`pnpm typecheck`（tsc＋check:design）。pre-commit 目前只有空的 lint-staged，沒有掛上。

## 階段 1：清違規（小改、立即見效）

每一處改成「紙上加幾 % 墨＋髮絲線」或暈染：

- [x] `components/layout/header/header.tsx:50` — 捲動後的毛玻璃底
- [x] `components/layout/header/nav.tsx:258` — 毛玻璃＋`shadow-lg`
- [x] `components/layout/header/nav.tsx:346,362` — 底線的漸層 → 一筆有起收的朱線
- [x] `components/layout/header/nav.tsx:447` — 下拉選單毛玻璃＋`shadow-xl`
- [x] `components/layout/footer/index.tsx:10` — 毛玻璃
- [x] `components/fab/fab-container.tsx:54-56` — 毛玻璃、`shadow-lg`、`zinc-50`
- [x] `routes/_layout/(home)/-components/home-editorial.tsx:70` — 漸層豎線 → 筆觸
- [x] `routes/_layout/notes/-components/notes-calendar.tsx:43` — 毛玻璃卡片
- [x] `routes/_layout/posts/-components/posts-sidebar.tsx:51` — 毛玻璃卡片
- [x] `check:design` 改成會失敗

**完成條件**：`check:design` 零錯誤；晝夜、手機各看一次。

> 完成：另外清掉計畫外的 toc-list、welcome、menu、editor-preview 等處；毛玻璃已由站主統一為 `.glass` / `.glass-strong`。

## 階段 2：字層的墨分乾濕

- [x] 標題樣式：`.ink-wet` / `.ink-dry` / `.ink-faded`（styles.css，只用 `--foreground` 混色與低透明度 `text-shadow`），對比度都過 AA
- [x] 套到：文章列表 `post-item.tsx`、筆記 `notes-journal.tsx`、碎念 `thinking-list.tsx`、分類 `categories-timeline.tsx`
- [x] 滑過：該列標題暫時變濕（150–200ms），鍵盤聚焦同樣效果
- [x] reduced-motion 下只換濃淡、不做暈

**完成條件**：這個節氣的文章一眼看得出「剛寫的」；拿掉樣式後版面完全不變。

> 完成：`.ink-row` / `.ink-wet|dry|faded` / `.ink-title`；滑過時標題由朱色改為「墨變濕」，朱色底線保留。

## 階段 3：庭的原型（只做 `/posts`）⚑ 決策點 ✅

> 完成（2026-10-26），站主已同意。最後的做法：**一張水墨石庭的 SVG**（`components/garden/garden-layer.tsx`、`garden-paths.ts`）。
> - 構圖參考龍安寺石庭：從斜上方看，透視壓縮的平行耙紋（遠密近疏），往上、往左淡進紙裡
> - 石參考雪舟的水墨石：低而寬、有稜面；輪廓粗細不一且在轉折處斷開，面的交界用折帶皴，頂上點苔，淡墨填面（不透明，擋住砂紋）
> - 石組坐在苔島上，島周圍繞四圈很扁的橢圓水紋；苔色隨季節（`mossTone`）
> - 筆觸邊緣用 `feTurbulence` + `feDisplacementMap` 打毛
> - 石組只在 ≥1280px（畫面右側有空白）時出現，避免壓到列表與側欄；窄螢幕只留砂紋
> - 晝：宣紙上的墨；夜：暗剪影、輪廓被月光勾亮。晝夜都在 1600×900 看過
>
> **走過的彎路（不要再走）**
> - 純 canvas 2D：圓斑狀的石頭不像石頭
> - 幾何 SVG（多邊形石、平塗、等寬線）：太像玩具、貼紙
> - three.js 3D（寫實打光的石、竹、燈籠……）：在部落格裡很突兀，像兩個焦點在搶；列表頁開 WebGL 成本也不值
> - 一頁一種景、九種景一次鋪開：違反「先驗證再鋪開」，而且中景不該搶字層
> - **原則**：庭是「畫」不是「物件」——照真實的參考圖與水墨畫法去畫；點景最多一處，大量留白；先只做一頁、給站主看過再鋪開
>
> **還沒做**：六種節氣耙紋目前只有直紋、波紋兩種在透視下畫出來，斜紋／同心圓／渦紋／青海波暫時歸到直紋或波紋。

## 階段 4：庭鋪到各列表頁（依階段 3 的教訓重新規劃）✅

> 完成（2026-10-26），站主逐頁同意。七個列表頁都只放砂紋（`GardenLayer stones={false}`），只有朋友圈加一處點景（飛石）；其他頁站主決定不加點景。

原本的「每頁一隅、九種景」已放棄（見階段 3 的彎路）。重新規劃：

- [x] 先補完六種節氣耙紋在透視下的畫法（`garden-paths.ts` 的 `rakePaths`），同一個節氣各頁都一樣
  > 斜紋＝收向右外側消失點的斜線；同心圓＝島外再繞 7 圈扁橢圓、其外直紋；渦紋＝扁螺旋、其外波紋；青海波＝扇形列、近列蓋遠列。`GardenLayer` 加 `stones={false}`（只有砂紋）。
  > 分類 `/categories/$slug`：已放砂紋，站主同意。
  > 筆記 `/notes`（列表＋側欄）、專欄 `/notes/topics`：已放砂紋，站主同意。
  > `rakePattern` 改為每輪完六種錯開一格（四季代表節氣 5／11／17／23 原本都落在斜紋，頁尾預覽看不出差別）；現在依序是斜紋／直紋／波紋／青海波。
  > 碎念 `/thinking`（單欄）：已放砂紋，站主同意。
  > 時間線 `/timeline`（單欄）：已放砂紋，站主同意。
  > 友鏈 `/friends`（單欄）：已放砂紋，申請表單輸入框加紙底（`bg-background`）擋住砂紋，站主同意。
  > 朋友圈 `/fcircle`（單欄）：已放砂紋，站主同意。點景：飛石（`GardenLayer scene="stepping-stones"`、`garden-paths.ts` 的 `STEPPING_STONES`）。參考 Wikimedia Commons 上踏石穿過礫石的照片（扁、橫寬、越遠越小越密、左右交錯）與雪舟山水裡的岸石（淡墨面、近緣一道斷續重墨）。一串踏石從右下畫面外往左上走，只在 ≥1280px 出現；1280 時最遠的石與字欄仍有空隙。站主同意。
- [x] 其他列表頁（分類、筆記、專欄、碎念、時間線、友鏈、朋友圈）先只放砂紋，**一頁一頁**給站主看，看過才放下一頁
- [x] 要不要加點景、加什麼，逐頁和站主討論；畫之前先找真實參考圖（照片＋水墨畫），最多一處，避開字層
- [x] 版面寬度不同的頁（單欄 `PageShell` vs 列表＋側欄）各自確認石組位置不壓字
  > 除 `/posts` 外都只有砂紋、沒有石組；單欄（分類、專欄、碎念、時間線、友鏈、朋友圈）與列表＋側欄（筆記）都在 1600×900 與手機看過，砂紋淡、不搶字。

**完成條件**：每頁晝夜、手機、桌機各看一次；同一個節氣各頁砂紋一致；站主逐頁同意。

## 階段 5：遠景補完（首頁）✅

> 完成（2026-10-26），站主已同意。遣水移到階段 6。

- [x] `ink-voyage.ts`：江中一座朱色鳥居（畫面唯一的高彩度物件，燈籠映在它身上）
  > 新檔 `components/ink-torii.ts`。參考：Wikimedia Commons 上嚴島神社大鳥居的照片（兩部鳥居：笠木上翹且覆黑、島木、貫出柱外、額束、前後各兩支稚児柱；夜裡倒影拉得很長）。
  > 畫法跟山同一套 GLSL：朱讀 `--zhu`（夜裡 `--ink` 會換成燈色），沿構件長向的乾筆筆絲＋飛白（露出紙）、輪廓與背光積墨、柱腳化進江霧、premultiplied alpha。夜裡朱壓暗、船上燈籠的暖光照在朝船那面，月光勾稜線。倒影是鏡像的同一組構件，被水紋扯碎、往下淡掉。
  > 鳥居停在鏡頭前方 105 單位（跟船一樣隨夜航前進，是「遙遙的去處」），捲動時往它推近——之後階段 6 的推近可以順著它。手機寬度時鳥居落在問候文字後方，字仍清楚。
  > 站主已同意。
- [x] ~~江的一側引出一道遣水，流出畫面~~ → **移到階段 6**：推近時才從江面引出遣水、化成庭的砂紋（站主同意）
  > 試過的做法：右岸留低平沙洲，遣水畫在地形 shader 上、位置跟著鏡頭。看得到，但只是遠處一條細線，不像畫的一部分，已移除。
  > 彎路：在地形上直接刻溝——鏡頭低、遣水遠，透視壓成一兩個像素；3D 地形上的細流先天吃虧。遣水是轉場裡的一筆，不是常駐的景。
- [x] `SeasonParticles` 確認只在首頁出現
  > 只有 `InkLandscape` 用到，而 `InkLandscape` 只在 `(home)/index.tsx`。
- [x] 手機上 3D 的幀率與耗電檢查；低階裝置退回 `ink-landscape` 的靜態版
  > 觸控裝置（`pointer: coarse`）只畫 30fps、pixel ratio 上限 1.25。省流量模式、`deviceMemory ≤ 2` 或 `hardwareConcurrency ≤ 2` 直接不載 3D，留在 SVG 山水。載入後開頭約 4 秒量幀率，低於 20fps 就釋放 3D、拿掉 `.is-3d`，SVG 山層淡回來。
  > 只在瀏覽器的手機模擬（375px、觸控）看過 3D 正常、沒有錯誤；真機的幀率與耗電、以及低幀率退回的那條路，還沒有在實機上驗證。

## 階段 6：轉場 ✅

> 完成（2026-10-27），站主逐項同意。列表之間暈染、首頁⇄列表推近／拉遠（遣水拿掉）、展卷／翻頁與兩者不重疊、所有轉場可中斷、reduced-motion 只淡入。手機寬度與真的 reduced-motion 設定還沒實際看過。

- [x] 列表 ⇄ 列表：**暈染**——點擊處一滴墨暈開蓋住舊景、水洗淡、露出新景（重用 `lib/ink-fluid.ts`）
  > 站主已同意。`components/ink-wash.tsx`（掛在 `__root`）在捕獲階段攔下站內連結點擊，`lib/ink-wash.ts` 判斷前後都是列表頁（文章、分類/$slug、筆記、專欄、碎念、時間線、友鏈、朋友圈）且路徑不同才做；同頁換篩選／分頁不做。`ink-fluid.ts` 新增 `spread`（點擊處暈開 380ms 蓋滿）與 `reveal(ms)`，換頁後 650ms 洗淡。每次才建 WebGL、播完釋放。轉場中按下、滾輪、按鍵直接換頁並撤掉墨；reduced-motion 不攔。晝夜在 800px 寬看過。
- [x] 首頁 → 列表：**推近**——鏡頭順江往鳥居推進、紙色漫上來接到列表頁的砂紋；反方向拉遠（原本要畫的遣水試過後拿掉，見下）
  > 站主已同意。以下第二、三段是最初的做法，遣水部分已拿掉。3D 與 SVG 的接法：兩邊不直接接，中間隔一層 2D 疊層（`components/ink-push.tsx`，掛在 `__root`），用 window 事件跟 3D 溝通（`lib/ink-push.ts`）。
  > 推近（約 1.1s）：`ink-voyage.ts` 加 `dolly`，鏡頭順江前進 62 單位、略壓低，停在鳥居前（不穿過去），先慢後快。3D 回報鏡頭前方江面一點的螢幕座標，遣水從那裡畫出：一筆淡墨水面加一道濃墨水線，蜿蜒流向右下、出畫面。接著紙色漫上來，疊層裡的 `GardenLayer`（與列表頁同一張、同一節氣耙紋）淡入。蓋滿才換頁，然後撤掉紙和遣水，砂紋原地接上列表頁自己的庭。
  > 拉遠：先蓋上紙、砂紋、遣水再換回首頁，遣水縮回江面、紙退去。首頁的 3D 要等主執行緒空下來才建（約 0.6s），建好時從推近的位置拉回（1.4s，先快後慢）；3D 沒載入（低階裝置）時只有 2D 那一層。
  > 轉場中按下、滾輪、按鍵直接換頁並撤掉疊層；reduced-motion 不攔。晝夜在 800px 寬看過。
  > 站主回饋「船和那條線很突兀」→ 推近時船不跟鏡頭走（鏡頭從旁經過、船退出畫面）。
  > **遣水已拿掉**（站主：沒人看得懂在幹嘛）。現在推近＝鏡頭推向鳥居＋紙色漫上來、砂紋淡入；拉遠＝紙與砂紋退去＋鏡頭拉回。DESIGN.md 第 1、5 節同步改了。
  > 彎路：遣水試過兩次（階段 5 畫在 3D 地形上、這裡畫成 2D 墨線），都不像畫的一部分。轉場不需要「解釋」江怎麼變成庭，紙漫上來就夠了。
- [x] 列表 ⇄ 文章、文章之間：維持既有展卷／翻頁，確認跟暈染不會疊在一起
  > 站主已同意。觸發條件本來就不重疊：展卷／收卷／翻頁只在一端是 `/posts/$slug` 時才有（`postTransitionTypes`）；暈染、推近只攔列表 ⇄ 列表、首頁 ⇄ 列表。補了兩個時間上的邊界：
  > 1. 暈染／推近被中斷、那一下又剛好點在文章連結上：展卷會馬上截圖，所以中斷時墨與紙立刻設成 `visibility: hidden`，不等 React 移除。
  > 2. 展卷／翻頁還在播時點列表連結：`post-transitions.ts` 新增 `isPostTransitionActive()`，這時暈染、推近不攔，直接換頁（View Transition 的畫面在最上層，墨會被蓋在底下）。
  > 瀏覽器實測：列表 → 文章（展卷）、文章 → 列表（收卷）、暈染中斷後立刻點文章，轉場期間畫面上都沒有墨或紙；換頁都正確。
- [x] 一碰螢幕／捲動／按鍵立即跳到結果；reduced-motion 只淡入
  > 站主已同意。
  > 中斷：暈染、推近原本就會在按下、滾輪、按鍵時跳到結果。展卷／翻頁原本只認觸控與滾輪，補上按下與按鍵（`installTransitionInterruptGuard`）。進站開場（`ink-intro.tsx`）原本不能跳過，現在按下、滾輪、按鍵就撤掉墨面、露出網站。
  > reduced-motion：暈染、推近、開場都不播。原本所有換頁都是硬切，現在 `postTransitionTypes` 對每次換頁回傳 `fade`，`styles.css` 的 reduced-motion 區塊讓新舊頁淡出淡入（0.2–0.25s），不位移、不展卷、標題不飛。
  > 驗證：開場按鍵跳過、在瀏覽器裡實測。reduced-motion 是用改寫 `matchMedia` 模擬：確認暈染沒攔、換頁帶的是 `fade`。淡入本身靠 CSS 的 `@media`，瀏覽器面板無法模擬，還沒親眼看過；也不支援 view transition types 的瀏覽器（如舊版 Firefox）仍是直接換頁。

## 階段 7：細節頁

- [ ] 404：霧裡的鳥居
- [ ] 登入：暖簾
- [ ] 載入：円相（取代現有 loading）
- [ ] 留言：站主回覆朱落款（絵馬造型改給友鏈用，見階段 11；留言框另想造型）
- [ ] OG 圖：依 `season-spec` 帶上節氣與耙紋

## 第二輪：參考 koimsurai 之後（2026-10-27）

站主看過 [宙と木](https://koimsurai.com/) 後的回饋：它好看的地方是**整體連貫加上換頁轉場**——整站一個常駐的世界，換頁時那個世界不重建，只是內容有編排地進出；背景本身不是重點（它的星空對我們來說太花俏，不學）。我們的問題：

1. **換頁轉場是整個頁面的特效，很影響體驗**：暈染、推近都是蓋滿全螢幕的疊層，要等墨或紙蓋滿才換頁
2. **首頁 hero 以外的區塊看膩了**
3. **nav 該改**

原則（沿用前面的教訓）：學「一個世界、一種材料、敢減、內容進出有編排」，不學它的星空與版型（見記憶：參考站可以借鑑但不要太像）；每項先做原型或給 2–3 個方向讓站主選，看過才鋪開。

## 階段 8：換頁轉場改輕 ✅

> 完成（2026-10-27），站主已同意。列表 ⇄ 列表、首頁 ⇄ 列表都改成「庭不動、只有字進出」；文章的展卷／收卷／翻頁維持原樣。

- [x] 拿掉全螢幕疊層式的轉場：列表 ⇄ 列表的暈染（`components/ink-wash.tsx`、`lib/ink-wash.ts`）、首頁 ⇄ 列表的推近／拉遠（`components/ink-push.tsx`、`lib/ink-push.ts`）。換頁不再等任何動畫
  > 為什麼拿掉：兩者都要等墨或紙蓋滿整個畫面才真的換頁（暈染約 0.4s、推近約 1.1s），每次換頁都被一個全螢幕特效擋住；站主看過 koimsurai 後認為該學的是「世界不動、只有內容進出」。
  > 拿掉的：上面四個檔案與 `__root` 裡的 `<InkWash />`、`<InkPush />`；`ink-voyage.ts` 的 `dolly`（推近鏡頭、`DOLLY_EVENT`、拉遠回首頁的 `consumePullOut`，推近時船不跟鏡頭走的那段也一起還原）；`ink-fluid.ts` 的 `spread` 與 `reveal(ms)` 的參數（開場只用固定 1s）；`post-transitions.ts` 的 `isPostTransitionActive()`；styles.css 的 `.ink-push .garden-layer`。`isListPath` 搬到新的 `lib/list-pages.ts`。進站開場（`ink-intro`）保留。
  > 首頁 ⇄ 列表：跟列表之間同一種（`lib/list-pages.ts` 的 `isSceneSwap`、View Transition type `list`）。往列表走時列表頁逐行進場；回首頁不排進場，交給 hero 自己的動畫。首頁沒有庭，所以換頁時庭跟著 0.1s 交叉淡化出現／消失，3D 夜航照常在首頁載入。
- [x] 背景常駐：畫層（砂紋等）移到根 layout 或讓同一張在換頁時不重建，換頁時背景不閃、不重畫
  > `GardenLayer` 從八個列表頁拿掉，改由 `routes/_layout/route.tsx` 依路徑掛一張（`lib/list-pages.ts` 的 `gardenFor`：文章有石組、朋友圈有飛石、其他只有砂紋）。列表頁之間換頁是同一個 DOM 節點，只換 props；瀏覽器實測換頁前後是同一個元素。
  > 路徑用「已經畫出來的那一頁」（最深的 match），不用 `useLocation`：location 在新頁資料載完前就換了，那時畫面上還是舊頁，庭和進場動畫會先套到舊頁上。
- [x] 內容進出的編排：舊內容很快淡出；新頁標題先出、列表一行一行跟上（每行 30–40ms，整體 < 400ms），只用 opacity 與小幅位移
  > 舊內容：View Transition 加一個 `list` type（`postTransitionTypes`），新舊整頁 0.1s 交叉淡化；庭與 header 新舊一樣，看起來不動。資料是在 `startViewTransition` 之前載完的，所以不會凍住畫面。
  > 新內容：`lib/page-enter.ts` 在 layout 的 `useLayoutEffect` 裡（畫出來之前）排好：標題那個 `<header>` 0ms、側欄（`PageWithSidebar` 的 `data-enter="aside"`）50ms、各列（`.ink-row` 與標了 `data-enter` 的區塊，例如文章列表上方的計數列、年份、筆記的月份）從 50ms 起每行 32ms，第 6 行以後一起出；每個 0.18s、上移 6px 淡入，最後一個在 ~390ms 結束。只有路徑換了才做，同頁換篩選、分頁不做；500ms 後把 class 拔掉。
  > 逐行進場的列：文章、筆記、碎念、分類用 `.ink-row`；時間線（年份、月份、各列）、專欄（卡片）、友鏈（卡片）、朋友圈（月份、各列）標 `data-enter`。時間線與專欄原本的 framer-motion 進場（模糊＋位移、每次掛上都播）拿掉，改由這套統一排，`Timeline` 的 `groupIndex` 也跟著拿掉。
  > 驗證：首頁 → 時間線／專欄／友鏈／朋友圈、回首頁都帶 `list`，列表頁有進場、換頁後沒有殘留 class。本機資料專欄 0 個、友鏈 3 個，卡片的進場在資料多的正式站還沒看過。
- [x] 文章的展卷／收卷／翻頁先保留，站主看過新的列表轉場後再決定要不要一起改輕
  > 站主決定維持原樣，不改輕。
  > 沒動，瀏覽器實測列表 → 文章（unroll）、文章 → 首頁（roll-up）照常。
- [x] 任何操作立即到結果；reduced-motion 只淡入
  > 進場中按下、滾輪、按鍵就把 class 拔掉、直接到結果；View Transition 原本的中斷（`installTransitionInterruptGuard`）也涵蓋 `list`。reduced-motion：不做逐行進場，換頁照舊帶 `fade`（改寫 `matchMedia` 模擬確認）。
  > 驗證：`/posts` ⇄ `/notes`、`/thinking`、`/timeline`、`/fcircle` → `/posts` 實際點擊，晝夜、800px 寬與手機（375px，從選單點）都看過；庭不重建、換頁後沒有殘留 class、沒有新的 console 錯誤。≥1280px 的石組只在 `/posts` 用 DOM 確認，沒有在寬螢幕親眼看過。

**完成條件**：換頁體感和沒有轉場一樣快；晝夜、桌機、手機各實際點過；站主同意。

## 階段 9：nav 改版 ✅

> 完成（2026-10-27），站主已同意。桌機是「墨帶＋燈」，手機是「捲軸墨帶」。

- [x] 先做 2–3 個方向的原型給站主選（例：文楷文字連結＋目前所在一點朱；或直排／側邊；不要膠囊、不要毛玻璃框）
  > 桌機看過三輪：甲乙丙（甲乙少了原本的優點，丙的目錄對其他語言不友善）→ 站主選「方向一的墨帶 nav ＋ 方向三的燈」合在一起，活動狀態與登入一起重做。手機另外比過印、書帶、燈照山水、題跋句、索引耳、燈扇（燈照山水在桌機難認、手機太擠），選了「捲軸墨帶」，因為最接近桌機。
  > 流程改了：之後新的方向先畫示意圖讓站主選，選定才做到 dev server 上（見記憶）。
- [x] 選定後實作：桌機 header、下拉（子選單）、手機選單、捲動後的樣子
  > 桌機（`components/layout/header/header.tsx`）：左邊一行站主在做什麼（「在用 / 在聽」，細節滑過才垂下紙條，不放頭像）；中間一筆乾筆墨帶（`InkBand`）托著各處，所在那處是一盞燈（晝朱、夜暖黃，`--lamp`），在子頁時直接寫子頁名稱；右邊「尋 Ctrl K」和讀者登錄都寫成字。滑過或聚焦出一張共用的紙（`lamp-cards.tsx`），換項目時紙變形、燈光移過去、內容一行一行浮上來。文章、專欄用固定左欄：最多 6 個＋「其他 n 類／個」，分類再多、名字再長，紙的大小都不變（塞 12 個長名字測過）。捲動後 header 有底色與一筆橫線，墨帶淡掉；內頁往下讀時讓位給標題。
  > 活動狀態（`owner-mark.tsx`、資料源 `devices-feed.ts`）：邏輯照原本的 DevicesStatus（視窗與音樂、點一下切換、視窗 idle 換音樂）；音樂圖示改成手畫的八分音符 SVG，播放時旁邊兩道燈色漣漪。首頁卡片裡細節排在名字下面，不垂紙條（會蓋住統計）。
  > 手機（`MobileScroll`）：左上一截墨帶寫著所在＋活動圖示；點一下往下捲開成一張紙（最多約七成高，右邊和下面露出內文），紙頭是活動狀態，下面是各處；點有子項的（文章、時光、更多）紙內分左右兩欄，右欄同樣最多 6 個＋「其他 n 類」。底下是「尋」與讀者。點哪處就換頁、紙收起。
  > 鍵盤：Tab 到某項就開卡片，↓ 進卡片，Esc 關閉回到該項；手機紙是 Dialog，焦點鎖在紙內。reduced-motion：燈不漂、不呼吸，紙不捲開只淡入。
  > 拿掉的：舊的 `nav.tsx`、`mobile-menu.tsx`、`cards/menu-cards.tsx`、`site-owner-avatar.tsx`、`devices-status.tsx`（資料部分留在 `devices-feed.ts`）。樣式在 styles.css 的「導覽：墨帶＋燈」一節。文案都進 `messages/*.json`（`nav_*`）。
- [x] 跟階段 8 的轉場搭配：換頁時 nav 不動、只換目前所在的標記
  > header 本來就在自己的 view-transition 層；換頁時只有燈（`layoutId`）順水漂到新的那一項。
  > 驗證：晝夜、1280px 與 375px 都看過；英文版文案看過；typecheck（含 check:design）與測試通過。日文版、沒登入時手機紙底的「讀者登錄」、正在聽歌時的漣漪沒有實際看到（本機當時沒在播）。

**完成條件**：晝夜、桌機、手機各看一次；站主同意。

## 階段 10：首頁 hero 以下 ✅

> 完成（2026-10-27），站主逐區同意。hero 以下整個重寫成「障子曆」（歲時記），hero 的 3D 背景不動、上面的字改成「題畫」。

- [x] 盤點 hero 以下的區塊（`home-editorial`、`location-card`、`skills-card`、`writing-timeline-strip`、`home-footer` 等）
  > 編號的近期筆墨＋右欄碎念／來信、cobe 地球、技藝圖示跑馬燈、筆耕不輟圓點軸、季節問候＋歡迎來信＋留下印記／訂閱通信。站主：跟 innei.in 太像。全部拿掉（檔案已刪），首頁現在只有 hero 與障子曆。
- [x] 先給 2–3 個方向讓站主選（要像同一個世界的延續，不是一張張卡片；找真實參考）
  > 走了四輪示意圖：① 拖尾題跋／江續平遠／冊頁一角——只換皮、架構還是 innei 的，作廢；② 加日式元素：歲時記／床の間／庭口，站主選歲時記但嫌 UI 不夠有創意；③ 歲時記的三個變體：障子曆／日めくり／節名隨捲動改寫，選障子曆；④ 障子太假 → 參考 Commons 的真障子（橫繁組子、框、鴨居敷居、雙軌）與鬼滅之刃無限城（背光暖紙、層層深度）重畫寫實版，再對照 hero 發現木構寫實版格格不入（等粗幾何線、咖啡色木頭、搶焦點），改成水墨版。
  > 彎路（不要再走）：保留 innei 的資訊架構只換皮；寫實木構的障子（多一種顏色、畫法跟 hero 不同、從遠景一下跳到伸手可及的建築）。
- [x] 選定後一區一區做，每區給站主看過
  > **第一區：水墨障子牆**（`(home)/-components/shoji-calendar.tsx`、`shoji-paths.ts`）。一季六個節氣是六扇障子，框與組子都是乾筆墨線（`feDisplacementMap` 打毛、偶爾少一根），紙就是頁面的紙，鴨居、敷居各一筆兩端淡進紙。點一扇（或 Tab＋Enter）就滑到隔壁那扇後面；還沒到的節氣淡、不能點。晝：窗外楓影透在紙上慢慢晃，有寫東西的窗紙上暈一片淡墨；夜：同一片換成燈，組子變成擋在燈前的剪影，拉開的縫裡是暗房與一點燈。障子下寫節氣名與篇數；上面一行「霜降　初候 霜始降　離立冬還有 11 日」與春夏秋冬切換。節氣與七十二候的換算在新的 `lib/saijiki.ts`（純函式，含測試；`season.ts` 匯出 `termDay`），候名用日本略本暦。燈與篇數只算文章、筆記。
  > **hero 題畫**（`welcome.tsx`）：學馬遠一角構圖，頭像月亮（晝為紅日）在左上，右上空處直排題字「唯一」＋小朱落款「影」＋兩行小字（h1），一欄一欄由上往下寫出來；社群改成文字連結。拿掉 emoji、彩色圖示、`<Developer />`、彈跳箭頭。英文直排會躺倒，改靠右橫排、手機排到月下。晝的朱色日暈跟著移到左上。
  > **第二區：三候分組**：拉開的節氣下依初候／次候／末候三列，文章、筆記、碎念依時間混排；目前那一候朱色、還沒到的淡掉；文章筆記用墨分乾濕；滑過一筆朱色手繪底線由左掃出（`.brush-link`）；換節氣時逐行浮上來（`data-rise`）。底下「翻閱時光 →」。
  > 樣式在 styles.css「首頁障子曆」「首頁 hero 的題字」兩節；文案都進 `messages/*.json`（`home_hero_*`、`home_saijiki_*`、`home_ko_*`、`home_kind_*`），節氣與候名三語都用漢字。
  > 驗證：晝夜、平板寬（629px）、手機（375px），中英日三語的 hero；typecheck（含 check:design）與測試（27 個）通過。1280px 以上的桌機只在縮小的面板裡看過整體構圖。
  > 限制：首頁 API 只給最新 4 則碎念，較早的節氣只看得到文章與筆記；要每個節氣都有碎念得改 `packages/api` 的 `home.getHome`。API 的 `recentWriting`、`letters`、`stats` 首頁已不再用。

**完成條件**：站主同意。

---

## 階段 11：友鏈與朋友圈改版

站主回饋（2026-10-27）：友鏈與朋友圈創意不夠、太僵化。

- [x] 友鏈 `/friends`：改成**繪馬**——每位朋友一塊繪馬掛在繪馬掛上，頭像是繪馬上的畫、站名用筆寫、介紹是背面的願文；滑過時那塊微微晃一下；申請友鏈＝「奉納」一塊新繪馬。先找真實繪馬與繪馬掛的照片當參考
  > 站主 2026-10-27 已同意。示意圖選了「甲 繪馬掛」（另一案是繩上一列、點了翻面）。參考 Commons 的絵馬掛：小屋簷、兩三根橫木、五角繪馬以繩掛成排。
  > 實作（`friends/-components/friend-grid.tsx`、styles.css「友鏈：繪馬掛」一節）：每組一座繪馬掛（屋簷一筆、兩柱，每排頂上一筆藏鋒出鋒的橫木），繪馬是乾筆描邊的五角板，角度由站名算、固定不隨機。頭像淡墨入畫（灰階），滑過才透一點原色；短的漢字站名直寫，夾英文或太長就橫寫兩行；網域小字在底。滑過／Tab 聚焦：那塊以繩為軸晃一下、站名轉朱，浮出「願文」紙條（介紹＋朋友圈最近一篇，可 Tab 進去點）；觸控時第一下開願文、第二下才去對方站。最後一組末尾一塊虛線空繪馬「奉納」連到表單；表單旁一塊繪馬即時寫上站名與頭像，送出後寫「已奉納，待站主掛上」（申請要審核，所以不會真的掛上去）。OG 預覽（`friend-preview-link.tsx`）跟願文重疊，拿掉。文案 `friends_offer*`、申請標題改「奉納一塊繪馬」。
  > 驗證：晝夜、約 630px 與 375px（一排三塊、沒有橫向捲動）、鍵盤聚焦出願文、手機點一下出願文；typecheck（含 check:design）與測試通過。本機只有 3 位朋友，朋友很多時的多排橫木只靠程式推算、沒親眼看過；reduced-motion 沒實測。
- [ ] 朋友圈 `/fcircle`：**流し灯籠**（站主 2026-10-27 選定）——朋友們的每篇新文章是一盞燈籠，順著江流下來，最新的在最近處；燈籠上寫站名與標題，點了開原文。延續首頁的江與燈籠，是同一個世界。燈籠是暖色光，要和「強調色只有朱」對齊；動態要克制（緩慢漂流、reduced-motion 靜止），列表資訊仍要好讀、可鍵盤操作。先找流し灯籠的真實照片與水墨畫參考
  > 站主 2026-10-27 決定先不改，流し灯籠的示意圖留作之後參考（甲：一行一盞，列表左側一道江、每列一盞燈、越舊越小越淡；乙：頁頂一段江＋下方列表連動）。/fcircle 維持現狀，含階段 4 的飛石點景。
- [ ] 繪馬原本排給留言框（階段 7）；友鏈用了之後，留言改用別的造型，免得同一個物件出現在兩處
- [x] 字層不因造型犧牲：名字、連結、介紹要好讀、好點，鍵盤可操作（友鏈：繪馬是整塊連結、Tab 聚焦出願文、長名字橫寫兩行）

**完成條件**：晝夜、桌機、手機各看一次；站主同意。

## 待決定

- ~~庭的畫法~~：已定案為 SVG 水墨（見階段 3）。階段 6 的「推近」要另外想怎麼從 3D 江山接到 SVG 的庭。
- 二十四種耙紋要全做，還是 4–6 種輪替？建議先輪替，看效果再補。
- 夜裡的庭要不要有燈（石燈籠）？會多一個暖色光源，要跟「強調色只有朱」對齊。

> 以上「待決定」已經被第三輪取代（庭、燈都拿掉）。

---

## 第三輪：重新設計（2026-10-28）

站主回饋：設計風格的一致性還是不夠，轉場也是；整個站很違和，要重新設計，原本的設計只當參考；要考慮語系。
診斷：元素太多。二十幾種東西分屬山水、神社、庭園、和室、文房、文具、聊天 App 七個世界，每一樣都單獨核准過，放在一起搭不起來；轉場有四套，日記與專欄內頁還是硬切；三語沒有進設計。

走過的路（demo 都在 artifact 裡）：
1. [三案文法比較](https://claude.ai/artifact/VWhpeTzZp4mJigfSNAq5kR)（一張紙／手卷／只靠字）→ 選了「甲＋乙」，但站主看完計畫後說那只是清理，要整個重新設計。
2. 站主：只保留墨帶 nav → 後來改成 nav 也可以拿掉；喜歡的只有 3D 江山＋鳥居（有更好的就換）和墨暈開場的互動。
3. [重新設計](https://claude.ai/artifact/PB7rikV9dpHMcmYPiVnfBi)：核心定成「墨與水，加一點朱」。首頁三案（一池墨／一筆／只留開場）→ 站主選「一池墨」和「只留開場」都保留、在 footer 切換；墨暈改用網站原本的 `ink-fluid`；轉場三案（字退字落／墨洇／水過）→ 選墨洇。

設計以 DESIGN.md 為準（已重寫）。前面寫的「階段 12–16（一張紙＋方向）」作廢。
流程照舊：一階段一個 session、站主看過同意才做下一階段、整份計畫做完才 commit。每個新畫面先出示意圖給站主選，選定才上 dev server。

### 階段 12：基礎

- [x] `packages/ui/src/styles/theme.css`：`--ink-1`…`--ink-5`；夜裡的強調改成提亮的朱（不再用各季的 `--pri`；admin 共用這份，要一起看）；`--season` 只留給墨暈
- [x] 動態 token（DESIGN.md 第 7 節），JS 端從同一處匯出
- [x] 字型依 `<html lang>` 切換：zh-Hant 霞鶩文楷 TC＋Noto Serif TC、ja Klee One＋Noto Serif JP、en Newsreader（Fontsource 分包）
- [x] `check:design` 改成擋元素預算以外的東西：`shadow-*`、`rounded-xl`、`.glass`、漸層、daisyUI 殘留、寫死的顏色
- [x] 小字 `--ink-3` 的對比度晝夜都過 AA

**完成條件**：typecheck（含 check:design）通過；三語各看一頁字型正確。

> 完成（2026-10-29），等站主同意。
> - **墨**：`--ink-1…5` = `--foreground` 在 oklab 混進 `--background` 100／80／**64**／38／13%（`--ink-3` 原訂 62% 只有 4.63:1，太貼線，改 64%）。tan-blog 加了 `text-ink-1…5`、`text-zhu` 等 utility。
> - **朱**：`.dark` 裡 `--zhu: oklch(0.72 0.13 38)`，`--ink`、`--primary`、`--ring`、`--sidebar-primary/ring`、`--timeline-dot` 都改指向它，四季同一個。`--pri` 沒刪：只剩舊裝飾（夜空天際線、燈影、`styles.css` 幾處）在用，後面階段拆掉那些東西時一起拿掉。`--season` 沒動（`ink-intro`、`ink-voyage`、信箋、季節預覽還在讀，後面階段拆）。
> - **對比度**（瀏覽器實測，晝／夜 × 四季，對 `--background`）：`--ink-3` 晝 4.88–4.94、夜 6.18–6.24，都過 AA 4.5；`--ink-2` 晝 ≥7.8、夜 ≥9.7；朱 晝 ≈5.0、夜 ≥7.3。`--ink-4`（≈2.4／2.7）只能當裝飾，不能放字。
> - **動態**：`styles.css` `:root` 的 `--dur-out/in/move`、`--stagger`、`--ease-out/move`；JS 是 `src/lib/motion.ts`（`DURATION`、`STAGGER`、`EASE` 陣列可直接給 framer-motion、`REDUCED_DURATION`）。`src/lib/motion.test.ts` 比對兩邊，已加進 `pnpm test`。還沒有元件改用（階段 15）。
> - **字**：新增 `@fontsource/noto-serif-tc`、`noto-serif-jp`、`klee-one`（400／600）、`@fontsource-variable/newsreader`（opsz＋italic），都依 unicode-range 分包。`styles.css` 在 `:lang(zh-Hant|ja|en)` 上定 `--locale-display` / `--locale-body`，`@theme` 出 `font-display` / `font-body`；舊的 `font-wenkai` 改成指向 `--locale-display`，既有元件在英日頁也跟著換。`<body>` 由 `font-sans` 改 `font-body`——內文從無襯線變成明朝／Newsreader，是這階段唯一看得到的變化。en 的字型串在 Newsreader 後面接霞鶩文楷／Noto Serif TC，漢字（節氣名）落到中文字型。變數寫在 `:lang()` 上，階段 17 內容標 `lang="zh-Hant"` 時，讓那個元素重新套 `font-body`／`font-display` 就會換。
> - **check:design**：列出元素預算以外的東西並分類計數，預設不失敗；`--summary` 只印各檔數量、`--strict` 有違規就失敗（階段 16 清完後改成預設）。不檢查 `components/ui`、`components/kibo-ui`、`lib/og`（OG 圖）；寫死顏色另外放行 `lib/term-themes.ts`（節氣色票）、`components/icons/`（品牌圖示）、`playground-runtime.ts`（iframe），以及 CSS 的 token 定義行（`--x: oklch(...)`）。現況 353 處：hard-color 212、shadow 62、gradient 54、glass 17、rounded 6、daisyui 2（`note-header.tsx`）。
> - **驗證**：`pnpm --filter tan-blog typecheck`（tsc＋check:design）通過；`pnpm --filter tan-blog test` 33／33。dev server（3004 被另一個 session 佔著，另開 `.claude/launch.json` 的 `tan-blog-alt`，port 3024）：zh-Hant `/posts`（夜）→ 內文 Noto Serif TC、標題霞鶩文楷；ja `/ja/posts`（晝夜）→ Noto Serif JP、Klee One；en `/en/login`（夜）→ Newsreader，「霜降」落到霞鶩文楷，按鈕是夜朱。admin：`tsc` 有 21 個錯誤，都是既有的型別問題（`createdAt`、`@/types/category` 等），跟這次只改 CSS 無關；admin dev server 編出的 CSS 有新的 `--ink-*`、`--zhu`、`--primary: var(--zhu)`。
> - **沒驗到**：後端 API 這段時間一直逾時（3004、3024 都一樣，`fetch failed / Headers Timeout`），列表與文章頁的內容沒看到，只看到 nav、錯誤頁、登入頁的字；admin 沒登入看不到後台內頁（會轉到部落格登入），只確認 CSS 有編進去。手機寬度、四季的實際畫面沒逐一截圖（對比度是用 JS 切 `data-season` 量的）。字型下載量沒量。

### 階段 13：nav 與 footer

- [x] 先出示意圖：nav（站名＋各區塊、所在一筆朱；分類與專欄等子項目怎麼放）、手機版、footer（版權＋首頁模式開關）
- [x] 選定後實作，取代 `components/layout/header/*` 的墨帶、燈、活動燈、下拉的紙
- [x] 三語文案進 `messages/*.json`，英文撐版面

**完成條件**：晝夜、桌機、手機各看一次；站主同意。

> **完成（2026-10-29），站主同意。** 最後的樣子以 DESIGN.md 第 6 節為準：nav 是右上一滴墨，點下去墨化開出兩欄選單；footer 是收尾一筆＋落款（寫到七十二候）＋三組字的開關。
> - 收尾清理：刪掉 `components/layout/header/` 的 `header`、`header-title`、`lamp-cards`、`owner-mark`、`devices-feed`、`nav-model`，以及沒人用的 `season-switcher`、`theme-toggle`；還在用的 `nav-parts`（只留 `focusRing`、`NavLink`）、`search-command`、`user-button` 搬進 `components/layout/nav/`。`styles.css` 刪掉舊的「導覽：墨帶＋燈」整節，只留首頁障子曆還在用的 `--lamp` 與 `[data-rise]`（階段 14 拿掉障子曆時一起刪）。check:design 從 353 處降到 346。
> - 驗證：typecheck（含 check:design）、test 33／33；dev server 清理後重新整理，`/posts` 的墨點、兩欄選單、footer 都正常，console 沒有新錯誤。
> - 留給後面：分類總表頁（階段 16）；英日的區塊名稱與「時光→時間線」「Notes→Journal」（階段 17）；`config/menu.ts` 還被首頁 welcome 讀，`nav_using` 等舊 nav 的三語字串沒刪（階段 14／17 一起清）；全站紙紋還沒決定；減少動態效果、低階手機幀率沒實測（階段 18）。

> 示意圖（2026-10-29）：[nav 與 footer](https://claude.ai/artifact/PHCauNdireRw7WpiMJakAS)。
> - 第一版（五個細節決定）站主退回：nav 只剩一排灰字，沒有特色。
> - 第二版：三個方向待站主選——甲「圈點」（所在的字旁加朱筆圈點，墨色由所在往外淡）、乙「大字」（所在區塊寫成大字，其他排成小目錄）、丙「直書」（nav 直排貼右邊）；可搭配。footer 改成落款（干支年＋節氣＋站名）。沿用第一版的建議：站名即首頁、朋友圈併進友鏈、子項目只在所在區塊出現、nav 只放搜尋、手機點開、拿掉季節預覽。
> - 第二版站主也退回（artifact 示意不好看、一般 nav 看膩了），改成直接在網站裡刻，從舊的手機捲軸 nav（不一開始就全部列出來）發想：
>   - 試做「所在」：平時只寫所在那一處，滑過才從它往兩邊洇開（`components/layout/nav/site-nav.tsx` 前一版，已被取代）。
>   - 站主給參考圖（右上朱線＋點、墨暈出選單），照圖做的 SVG 版太醜，站主說不用照圖。
>   - 目前：**墨點**——右上一點墨，點下去用開場同一支 `ink-fluid` 在那一點連滴幾滴，化成一池墨流邊的「紙」，選單字從墨裡收乾浮出（`ink-fluid` 先加了 `pool`／`drop`，階段 14 的水面也要用）。`_layout/route.tsx` 已換成 `SiteNav`；舊的 `components/layout/header/*` 還在，選定後才刪。
>   - 站主同意墨點方向（2026-10-29），接著修：每次打開換一張新畫布（`dispose` 會讓 WebGL context 失效，舊畫布不能重用，第二次打開會什麼都畫不出來）；`drop` 加 `force`，導覽用 0.5，墨紋少一點；晝夜墨流邊緣都用淡墨（前景混一半紙色），不混節氣色；多一滴蓋到「搜尋」那一行；手機上墨池後面再鋪一層淡紙色（在畫布底下）。
>   - 看過：桌機晝夜、手機 375 晝夜、`/en/categories/programming`、`/ja/friends`；typecheck（含 check:design，新檔沒有違規）、test 33／33。
>   - 站主：墨點本身要設計。改成一滴墨的 SVG（`InkDot`，動畫在 styles.css「墨點」一節）：不規則的墨芯＋濕亮、外圈淡墨洇痕（平時慢慢一呼一吸）、兩三點濺墨；滑過墨芯鼓起；打開時墨芯下墜消失，原地泛出一圈手畫的漣漪，停著當收起鈕。夜裡淺色墨點像月亮，改用朱。放大到 220px 檢查過晝夜、實際大小看過一次。
>   - 站主：不明顯 → 加了平時每 4.5 秒泛出的漣漪；站主：那圈太淡、點太大 → 漣漪改朱色、線加粗、接連兩圈、亮久一點才淡，墨芯縮到 0.9 倍、洇痕收小。定格在泛開那一刻檢查過實際大小。
>   - 討論「分類、專欄多了怎麼辦」，站主同意：專欄併進日記；選單第一欄只放各區，子項目放第二欄（桌機滑過那一區時左邊再落一滴墨展開、打開時先展開所在那一區；手機第二欄取代第一欄＋「‹ 區名」）；第二欄最多 6 個，其餘收成「其他 N 類 →」「全部專欄 →」。DESIGN.md 第 0、6、7 節跟著改（墨暈多一處、深度表）。桌機與手機各看過一次。
>   - nav 定案。footer：落款（干支年＋節氣・第幾候＋候名＋站名）＋三組字的開關（首頁 水面｜素面、晝｜夜、語言）；站主覺得單調，討論後加「七十二候」與「收尾一筆」（捲到頁底寫出來的乾筆墨）。全站紙紋（事先畫好的纖維圖，取代現在即時算的 SVG 雜訊）另外決定，還沒做。新增 `lib/home-mode.ts`（首頁模式存在 localStorage，階段 14 首頁才讀）、三語 `home_mode_*`／`footer_home_mode` 字串；季節預覽拿掉，`seasonInitScript` 改成 `SEASON_INIT_SCRIPT` 只清舊覆寫（`season-switcher.tsx` 已沒人用，最後清理時刪）。看過：晝夜、手機 375、footer 切到 en／ja 的字串與換語系。
>   - 待辦：分類總表頁（`/categories` 還沒有，「其他 N 類」暫時回文章列表，階段 16）；專欄目前 0 個，第二欄只有「全部日記」「全部專欄 →」，多個專欄時的樣子沒實際看到。
>   - 沒做、沒看到（nav 那時候）：減少動態效果的退回（一片紙淡入）沒實際開設定看；低階手機的幀率沒量；英日介面裡分類名稱是 API 給的中文（階段 17）；「日記」英文還是 Notes、「時間線」中文還是「時光」（階段 17 改 key）。

### 階段 14：首頁與開場

- [x] `ink-fluid` 加 `pool`、`drop`（demo 裡的寫法），原本開場的行為不變（`pool`／`drop` 階段 13 已加，這階段再補畫布尺寸與暫停）
- [x] 首頁字層：題字、兩行介紹、節氣與候、最近的文章與日記
- [x] 水面模式：水紋＋滴墨＋漣漪＋攪動；開場退掉後在水面接一滴；`afterLoadIdle` 後才建立，不可見時暫停、離開釋放
- [x] 素面模式；footer 開關（localStorage）；減少動態效果或沒有 WebGL2 時自動素面
- [x] 拿掉 3D 夜航（`ink-voyage.ts`、`ink-boat.ts`、`ink-torii.ts`、`ink-landscape.tsx`）、物候飄落、障子曆
- [x] （站主追加）筆跡模式、水墨鳥居、社群圖示與倒影——見下面第二、三版
- [ ] 手機實機看水面的幀率與耗電（沒驗到，留到階段 18）

**完成條件**：兩種模式晝夜、手機、桌機各看一次；站主同意。

> **站主同意（2026-10-30），以第三版（水墨鳥居）定案。** 下面依序是第一版、第二版（站主退回）、第三版的紀錄，最後是收尾檢查。
>
> 第一版（2026-10-29）：
> - **字層**（`routes/_layout/(home)/index.tsx`）：題字「唯一」橫排（`lang="zh-Hant"`，三語都用文楷）、兩行自我介紹、目前節氣・第幾候＋候名（漢字，節氣名用朱，跟 footer 落款同一套）、「離立冬還有 9 日」（照語系翻譯）；下面兩欄「最近的文章」「最近的日記」各三則（日期＋標題，滑過變朱），各接「全部文章 →」「全部日記 →」。資料沿用首頁 API 的 `timeline.items`。頭像、社群連結拿掉了（demo 裡也沒有）。只用紙、`--ink-1…3`、朱。
> - **水面**（`-components/water-surface.tsx`）：題字那一整塊（約 86svh）後面兩張畫布——底下 2D 畫 9 道很淡、慢慢起伏、兩端淡出的水紋（30fps）和點下去的兩圈扁漣漪；上面是 `ink-fluid` 的 `pool`（墨散得比導覽快，幾秒內淡掉）。點一下 `drop`＋漣漪；滑鼠滑過 `stir`（觸控不攪動，免得跟捲動打架，`touch-pan-y`）。邊緣濃度比開場高（晝 `edgeK` 2.4／`edgeMax` 0.78；夜 1.8／0.6），晝夜都不混節氣色，夜裡用前景混三成紙色的淡墨。水面有一行小字提示「點水面滴一滴墨，游標滑過攪動」（觸控：「點一下水面，滴一滴墨」），建好才淡入。
>   - 開場接水面：`lib/ink-intro.ts` 加 `markIntro`／`afterIntro`，`InkIntro` 播完（或被跳過、引擎建立失敗）時通知；水面在開場第一滴墨的位置（視窗 50%／44%）落一滴大一點的墨。站內換頁回首頁沒有開場，就不落。
>   - 省電：`afterLoadIdle` 後才建立；分頁不可見或捲出畫面（IntersectionObserver）兩張畫布都停；沒人碰 9 秒（墨已淡到看不見）流體就 `pause`，下次點或滑過再 `resume`。離開首頁 `dispose` 並移除畫布，回來換新的畫布。換晝夜整片重建（顏色建立時讀 token）。
>   - `ink-fluid` 的改動：畫布尺寸與 `drop`／`stir` 的座標改用畫布自己的大小（以前寫死視窗大小；開場與導覽的畫布本來就是全螢幕，行為不變）；`pool(theme, fade?)` 可指定墨散掉的快慢（預設不變）；加 `pause()`／`resume()`。
> - **素面**：`lib/home-mode.ts` 加 `useHomeView()`（讀者選的＋減少動態效果＋WebGL2 建立失敗時 `markNoWater()`）與 `HOME_MODE_INIT_SCRIPT`（`__root.tsx` 的 `<head>`）：第一次繪製前就在 `<html data-home-plain>` 標好，首頁版面用 `[html[data-home-plain]_&]:min-h-0` 收起水面的空位，素面的讀者不會先看到空一大塊再縮回去。footer 的開關照舊讀 `useHomeMode()`（讀者自己選的）。
> - **刪掉**：`components/ink-voyage.ts`、`ink-boat.ts`、`ink-torii.ts`、`ink-landscape.tsx`、`season-particles.tsx`；`(home)/-components/shoji-calendar.tsx`、`shoji-paths.ts`、`welcome.tsx`；`config/menu.ts`（只剩 welcome 在讀）；`config/mega-menu.ts` 只留登入對話框用的 `SITE_OWNER`；`lib/saijiki.ts` 只留 `KO_NAMES`、`termAt`、`daysUntil`，新增 `KO_ORDER`（footer 原本自己定義的，搬過來共用），障子曆用的 `seasonSlots`、`latestSeasonYear`、`bucketByTerm` 等和它們的 4 個測試一起刪（test 33 → 29）；`lib/term-themes.ts` 的飄落物比例（`mix`、`ParticleKind`）；`package.json` 的 `three`、`@types/three`（`pnpm-lock.yaml` 跟著變）。`styles.css`：首頁主視覺（水墨遠山、燈籠、霧、3D 夜航）、`.ink-fade`、`.moon-avatar`、晝的山水、`--lamp`、`[data-rise]`、障子曆、hero 題字、障子曆的朱筆底線（`.brush-link`）各節（晝的 `.cloud-sea { display: none }` 留著，雲海階段 16 才拿）。三語字串刪 57 個：舊 nav 的 `nav_*`（`nav_using`、`nav_music_*`、`nav_card_*` 等）、`mobile_menu_description`／`more`、季節預覽 `season_*`、障子曆 `home_saijiki_*`／`home_kind_*`／`home_ko_*`；新增 `home_until_next`、`home_water_hint(_touch)`、`home_recent_posts`／`notes`、`home_all_posts`／`notes`。check:design 346 → 273，新檔沒有違規（水紋顏色直接讀 token 算出來的色，不寫死）。
> - **驗證**：`pnpm --filter tan-blog typecheck`（tsc＋check:design）通過；`pnpm --filter tan-blog test` 29／29。dev server（3004 被另一個 session 佔著，用 `tan-blog-alt` 3024）：
>   - 開場接水面實際看過（晝、夜、手機 375）：開場墨退掉後約半秒內，同一處落下一滴化開；量過時間，水面在開場結束前約 3 秒就建好了。
>   - 水面：桌機晝夜點擊滴墨＋漣漪、滑過攪動；手機 375 晝夜點擊；素面：桌機晝、手機 375 晝夜，重新整理時直接是素面版面，沒有先出現水面的空位。
>   - 三語：`/en`、`/ja` 桌機晝（提示字、「9 days until 立冬」、「From the journal」英文撐得住）。
>   - 離開首頁畫布移除、上一頁回首頁重建兩張畫布並可點；導覽墨點在首頁上照常打開（`ink-fluid` 改尺寸後沒壞）。console 沒有新錯誤（只有 3024 打 API 的 CORS，跟這次無關）。
> - **沒驗到**：手機實機的幀率與耗電（只在桌機瀏覽器模擬 375 寬）；減少動態效果沒實際打開系統設定看（邏輯：`HOME_MODE_INIT_SCRIPT` 與 `useHomeView` 都讀 `prefers-reduced-motion`，開場本來就不播）；沒有 WebGL2 的退回沒實測；英日的夜、英日手機沒逐一截圖。
> - **留給後面**：英文的「立冬」在句子裡沒標 `lang`（落到中文字型是對的，但沒標，階段 17）；最近文章的英日標題沒翻譯時沒有「In Chinese」小標（階段 17）；`_layout/route.tsx` 還有「回到首頁不排：hero 有自己的進場」的舊轉場邏輯（階段 15）；`lib/season-spec.ts` 的 `inkDryness` 現在只剩測試在用（庭與墨分乾濕，階段 16 一起清）；還有幾個非導覽的三語字串沒人用（`footer_copyright`、`page_home_title`、`comment_dislike`、`posts_eyebrow`），沒動。
>
> **第二版（2026-10-30）**：站主看完說首頁「沒有讓人眼前一亮」，而且 demo 的筆跡互動也要保留、在 footer 切換。
> - **首頁模式三選一**：水面（預設）｜筆跡｜素面。`lib/home-mode.ts` 的 `HomeMode` 多了 `brush`；`<html>` 上的標記改成 `data-home-view="plain|brush"`（水面不標），`HOME_MODE_INIT_SCRIPT` 照樣在第一次繪製前標好。水面建不起來（沒有 WebGL2）只讓選水面的退回素面，筆跡只用 2D 不受影響。footer 多一個「筆跡／Brush／筆」。DESIGN.md 第 0 節元素預算加一列「筆跡」（只在首頁的筆跡模式），第 5、6 節跟著改。
> - **題字**（`-components/hero-title.tsx`）：放大成首屏主角（`clamp(5.5rem, 19vw, 13rem)`），每次進首頁一個字一個字寫出來——墨先暈開再收乾（模糊 7px → 清楚），「唯」由上往下、「一」由左往右；開場還在播就藏著等它退掉（`lib/ink-intro.ts` 加 `whenIntroGone`）。素面、減少動態效果不寫。兩行自我介紹移到首屏左下，節氣與候、提示字在右下（手機上疊成一欄）。
> - **水面加倒影**：題字照它在畫面上的字型、位置畫進一張翻過來的小畫布，每幀一條一條（2px）橫向錯開地畫在題字腳下，越往下越晃、越淡；點下去的漣漪經過時那幾條晃得更大。題字寫完倒影才在 1.4 秒內浮出來。水紋改成從題字腳下開始。
> - **筆跡**（`-components/brush-surface.tsx`）：游標就是筆，滑過留下墨；越慢越粗（1.5–15px），寫快了分岔成四根筆毛、隨機斷開露出飛白；墨約 2.6 秒乾掉。乾掉是往紙色混過去（不透明），不是變透明——半透明的線段在接頭重疊會一顆一顆的。觸控要按著拖曳才寫（這一塊 `touch-action: none`），所以手機上筆跡模式的首屏矮到 66svh，下面的列表捲得到。沒有墨時不跑動畫。
> - 新增三語字串：`home_mode_brush`、`home_brush_hint`、`home_brush_hint_touch`。
> - **驗證**：typecheck（含 check:design，新檔沒有違規，仍 273 處）、test 29／29。dev server（3004；後端 3000 沒開，另外用 `.claude/launch.json` 的 `server` 開起來）：1280 夜的水面——開場退掉後題字依序寫出（量過：開場結束約 3.6 秒時「唯」開始、5.3 秒寫完）、倒影浮出、接開場的一滴；1280 晝點在倒影旁，倒影跟著晃；筆跡 1280 夜（模擬一慢一快兩筆，粗細與分岔正常、接頭不再一顆一顆）；手機 375 夜的筆跡（首屏變矮、觸控提示）與素面。
> - **沒驗到**：筆跡沒用真的手指在手機上寫過（只有模擬事件與桌機滑鼠）；夜裡雲海（`.cloud-sea`，階段 16 拿掉）亮的地方，快乾的筆跡是紙色、可能看得出一點；英日的新版沒逐一截圖。
>
> **第三版（2026-10-30）**：站主：名字不要那麼大；背景不能無聊也不能元素多 → 討論三案（節氣大字／水墨鳥居／紙片），站主選「水墨鳥居」，鳥居要紅、社群連結用圖示、首屏矮一點；參考了 blog.cosine.ren/friends 裡幾個站（多半是一段短的自我介紹＋一排社群圖示，接著就是文章）。
> - **首屏**：高度 `clamp(32rem, 72svh, 44rem)`。左邊名字回到一般標題大小（`text-4xl`／`md:text-5xl`）、兩行標語、一排社群圖示（`config/social.ts`，tabler 細線圖示，名字放 `aria-label`／`title`；取代以前 `config/menu.ts` 的 `SOCIAL_LINKS`）。**社群圖示那一行的底就是水線**。節氣與候、提示字在首屏最下面。題字一字一字寫出來的 `hero-title.tsx` 拿掉了。
> - **鳥居**（`-components/torii.ts`、`torii-layer.tsx`）：2D 畫布畫的明神鳥居，用朱（`--zhu`）；每一筆是一層：毛邊輪廓（每 3px 一點往內外推）、暈開的濕邊、起筆飽收筆淡、收筆處的飛白、墨的顆粒。固定種子，同樣大小畫出來一樣（倒影另外畫一份也對得上）。站在水線上，桌機在右、手機縮小貼右。開場退掉後照筆順 2.2 秒畫出來（`whenIntroGone`）。水面、筆跡模式有，素面沒有。
> - **倒影**：水面模式畫鳥居（朱）與最後一行社群圖示（svg 轉成圖片再翻過來）的倒影；鳥居畫完才浮出來。水紋從水線開始。
> - DESIGN.md：元素預算加一列「鳥居」（唯一的物件，只在首頁首屏），第 0 條「不放物件」改成「除了首頁的鳥居」；第 5 節照新的首屏改寫。
> - **驗證**：typecheck（check:design 仍 273，新檔沒有違規）；1280 夜、1280 晝、手機 375 晝看過（鳥居的位置、倒影、圖示倒影；手機第一版鳥居壓到標語，已縮小貼右）。
> - **沒驗到**：鳥居一筆一筆畫出來的過程只看到畫到一半的一格，沒有逐格看；筆跡模式配鳥居、素面配新版面、英日都沒截圖；標語沿用原本兩行自我介紹（站主要另外寫標語再換）。
>
> **收尾檢查（2026-10-30）**：
> - 鳥居畫出來的過程：量畫布上鳥居的像素，開場結束（約 3.8 秒）後約 2.2 秒內一路增加到畫完，筆順照預期。
> - 1280：`/en` 水面、`/ja` 筆跡、`/` 素面都看過；英日的標語、提示字撐得住版面。
> - 修了一個 bug：鳥居、水面、筆跡三層是兄弟節點，原本都用 `key={theme}`，key 重複，切到素面時舊的鳥居留在畫面上（console 有 duplicate key）。改成 `torii-`／`water-`／`brush-` 前綴之後，素面沒有畫布、筆跡是鳥居＋筆跡兩張，重新整理後沒有新的 duplicate key 錯誤。
> - typecheck（check:design 273，新檔沒有違規）、test 29／29。
> - 仍沒驗到：手機實機（幀率、耗電、手指寫筆跡）、減少動態效果、沒有 WebGL2 的退回，都留到階段 18；yui540.com 還沒細看，之後當參考（學方法、不做得像）。
>
> **筆跡第四版（2026-11-03，站主同意）**：站主要筆跡當預設、重新設計，並加顏色。
> - 先看了舊版：慢寫是一條一樣粗、一樣灰的圓頭管子，快寫是兩三條平行細線；滑鼠移去點連結也拖出墨、會蓋到字上；手機首屏 62svh 整塊 `touch-none`，往上滑捲不動。
> - **預設改成筆跡**（`lib/home-mode.ts`）：存的值改成 筆跡＝不存、`water`／`plain` 才存；`<html data-home-view>` 改成 water／plain 才標。減少動態效果只讓水面換素面，筆跡照常。footer 順序 筆跡｜水面｜素面。
> - **筆觸重做**（`brush-surface.tsx`）：一排筆毛的墨點沿筆畫蓋過去、邊上錯開（邊緣是毛的）；起筆一團飽墨、提筆收尖；墨量隨長度用掉、寫快也乾，筆毛一段一段乾掉（長條的飛白，邊上先乾）；前 0.9 秒濕邊暈開；數位筆讀筆壓；`getCoalescedEvents` 讓快寫也順。滑鼠停 0.22 秒再動是新的一筆。名字那一欄（`avoid`）不寫。
> - **觸控**：整塊改 `touch-action: pan-y`，橫著起筆才寫、直著滑捲動；先收著不畫，移動超過 10px 且偏橫才算數。手機首屏回到 72svh。
> - **示範一橫**：鳥居畫完 0.4 秒後，在水線下 14px 從鳥居左外側寫到右外側（1.1 秒、慢快慢），讀者已經在寫就不示範；減少動態效果不寫。提示字和顏料在鳥居畫完才淡入。
> - **顏料**（站主選 B）：墨、朱、花青、赭石、藤黃；token 在 `styles.css`（`--pigment-*`，晝夜各一組）；`-components/brush-pigment.ts` 存在 localStorage；首屏右下一排小色點（radiogroup，三語名字在 `aria-label`／`title`）。DESIGN.md 第 0 節加一列「筆的顏料」，第 5 節改寫。三語字串新增 `home_brush_pigment`、`home_pigment_*`，`home_brush_hint_touch` 改成「橫著拖曳，就能寫」。
> - **驗證**：tsc 只剩別的 session 的 `posts/-components/post-client-page.tsx` 一個沒用到的 import；check:design 我的檔案沒有違規。dev server 3004（另一個 session 開的）：桌機夜、晝看了示範一橫、慢寫／快寫／長筆（凍結時間截圖）、五種顏料；手機 375 晝模擬觸控：橫寫有墨、直滑沒有墨，首屏 585px。
> - **沒驗到**：真手機上手指寫與捲動（iOS 對 `pan-y`＋pointer events 的行為）、數位筆筆壓、減少動態效果實測、英日的提示與色點寬度、晝夜切換時色點顏色。
> - **觸發方式改了**（站主：滑過就寫沒辦法好好畫）：滑鼠、筆都改成按著拖曳才寫、放開收筆，拿掉「停 0.22 秒算新的一筆」；觸控除了橫著拖曳，按住不動 0.24 秒也能拿起筆，之後上下寫也不捲動（非 passive 的 `touchmove` 擋掉）。提示字三語跟著改。dev server 上模擬過：只滑過不留墨、按著拖曳畫圈、觸控按住後直著寫都對；真手機沒驗。
> **筆跡第五版：大家一起寫（2026-11-03，等站主同意）**：
> - **資料**：`packages/db` 新表 `home_strokes`（id、user_id→user、day（台北日期）、pigment、points jsonb、ink、created_at），migration `0008_home_strokes`（站主同意後已套到開發庫 192.168.0.11:5434；**正式庫還沒套，部署前要先 `db:migrate`**）。
> - **API**（`packages/api/src/routers/home-ink.ts`）：`homeInk.today`（今天最新 800 筆＋登入的人剩多少墨）、`homeInk.live`（event iterator：別人的筆一段一段、`saved`、`erase`，30 秒沒事送 `ping` 防 Cloudflare 斷線；全站 500、同 IP 4 條）、`homeInk.write`（protected；每 0.1 秒一段、最多 120 點、一筆最多 1500 點、座標範圍檢查；每人每秒 30、每分 900 次；每天墨 300000（鳥居高 ×1000，朱 ×3），超過就不轉不存；done 才寫進資料庫；換日時刪前幾天的）。轉發用記憶體裡的 listeners（單台，不用 Redis）。後台 `admin.homeInk.list／erase／eraseUser`（只有 API，後台頁面還沒做）。`context.ts` 拆出 `createContextFromHeaders`。
> - **伺服器**（`apps/server/src/index.ts`）：`.ws('/ws/rpc')` 接 `@orpc/server/bun-ws` 的 RPCHandler，同一套 router；連線時檢查 Origin（`CORS_ORIGIN`）、算一次 context（登入狀態、IP）；Elysia 先把 JSON 解析成物件，轉回字串再交給 oRPC。換框架只改這一段。
> - **前端**（`(home)/-components/ink-live.ts`、`brush-surface.tsx`）：`@orpc/client/websocket` 連 `VITE_SERVER_URL` 換成 ws 的 `/ws/rpc`；斷線 2、4、8…最多 30 秒重連，重連後重拿今天的紙。乾痕一張畫布（實色、整張 16%）＋寫字一張畫布；格子上限與 800 筆照 DESIGN.md 第 5 節。自己的筆（登入時）照順序一段一段送，存好了變乾痕；別人的筆晚 0.15 秒照時間畫、濃度八成，`saved` 後變乾痕；`erase` 拿掉。三語新增 `home_brush_keep`、`home_brush_ink_out`。
> - **驗證**：tan-blog tsc（只剩別的 session 的 post-client-page 一個）、server tsc 通過、check:design 新檔沒有違規。Node 腳本走 WebSocket：`live` 連得上、匿名 `write` 回 UNAUTHORIZED、`today` 正常。Bun 腳本直接呼叫 router：兩段寫入→`chunk:2`、`chunk:1:done`、`saved` 轉發，`today` 拿得到、墨量扣了 1000；超長的朱筆被拒（reason ink）；後台 erase 後收到 `erase`。開發庫放了 5 筆測試乾痕（墨、花青、赭石、藤黃、朱，掛在第一個使用者名下，今天 0 點前自動不見），首頁 3004 夜裡看得到淡淡的乾痕繞著鳥居、匿名提示有出來。
> - **沒驗到**：瀏覽器裡登入後實際寫、兩個分頁互看（這個瀏覽器沒登入，第三方登入我不能代登）；正式環境 Caddy／Cloudflare 的 WebSocket（`/ws/rpc` 要能 upgrade）；手機耗電；英日的提示長度。
> - **之後**：後台的「今天的紙」頁面（API 已有）；封鎖帳號沿用 Better Auth 的 banned（`write` 已擋 banned）；「誰在瀏覽」與匿名 id。
> - **追加（站主）：橡皮擦、綠與咖啡色**：顏料改成 8 色——墨、赭墨、赭石、藤黃、汁綠、石綠、花青、朱（伺服器 `PIGMENTS` 同步）；新 token `--pigment-zhemo／zhilu／shilu`。橡皮擦：登入的人才有；`homeInk.today` 每筆多帶 `mine`（不給別人的 userId）；新 `homeInk.eraseMine`（protected、每分 60 次、只刪自己今天的、墨退回、發 `erase`）。前端按著拖過去碰到自己的乾痕就拿掉，放開一起送。驗證：server／tan-blog tsc 通過；Bun 腳本：`mine` 旗標對、別人擦不掉（deleted []）、自己擦得掉並退墨、新顏料 `zhilu` 寫得進去；3004 夜裡 8 色各寫一筆看過、橡皮擦圖示有出來。沒驗到：瀏覽器裡實際用橡皮擦擦乾痕、晝的新色。
> - **原本的討論定案（照做了）**：
>   - 只有登入的人寫的會保存、即時給別人看；匿名只在自己畫面上寫、不廣播（之後做「誰在瀏覽」時再給匿名一組 id，訊息格式先留欄位）。
>   - 技術：oRPC 的 WebSocket 轉接器（router 放 `packages/api`，換框架只改接上去那幾行）；資料存現有 Postgres；Redis 不用（單一容器，記憶體轉發）。Cloudflare 閒置約 100 秒斷線要心跳；IP 要讀 `CF-Connecting-IP`；重連後依最後的筆畫 id 補。
>   - 留下的樣子：乾了之後留一層淡乾痕到當天結束（每天 0 點換紙，還沒最後確認）。
>   - 寫滿：乾痕全畫在同一層再整層約 12% 疊上去（再多也不會黑）；首屏分格，每格墨有上限、滿了舊的先淡；同時最多約 800 筆；名字那一欄與鳥居不留乾痕。
>   - 防濫用：每個帳號每天一池墨（朱少一點）；每秒點數、每筆長度、連線數上限；同一格同一人有上限；後台看今天的紙、擦一筆、擦某帳號全部、封鎖帳號。
>
> **首屏以下：一封信與円相（2026-11-03，站主同意定案）**：站主覺得首屏以下的兩欄「最近的文章／日記」（各三則）太單調。
> - 討論：先給了三案（甲 乾筆線往下接成一條、依節氣混排文章日記想法；乙 各頁的影子：皺紙、分類小印、漢字日期；丙 外面的人：朋友圈墨滴＋最新留言），站主：日記可能先隱藏（沒時間寫）、甲桌機太空、乙丙太一般 → 再提「一封信」與「眉批」；站主問寫作圖表 → 提円相（乾筆線寫成一年一圈，寫得少就是飛白，不像熱力格或圓點軸），站主畫了概念圖（左信、右円相、落款），照元素預算調整後定案：背景不放山水與鳥居、朱落在今天所在、從立春起算、四立不加黑點改成每篇一個「、」、「時光 →」、不放自動的感想句。日記照算進去（隱藏後自然不會有新的點）。
> - **API**（`packages/api/src/routers/home.ts`，後台不用改）：`letters` 改成只取審核通過、在文章或日記下、不是站主（`user.role` 含 admin）的最新一則，內容截成 80 字的純文字，多 `ref`（那一篇的標題與連結；那篇下架就不給）；新增 `thoughtDates`（400 天內想法的日期）。原本 `letters` 沒有過濾審核狀態，首頁之前也沒在用。
> - **前端**：`(home)/-components/home-letter.tsx`（信）、`enso.tsx`（円相）、`rich.tsx`（三語句子裡嵌元件）；`index.tsx` 只換掉最下面的兩欄與 `Recent`（首屏、筆跡的部分沒動）；`lib/saijiki.ts` 新增 `springYear`（從立春起算的 24 個節氣，含 2 個測試，test 30 → 32）；`timeline/-components/brush-line.tsx` 匯出 `hash`、`rng`；styles.css 新增「首頁的円相」一節。三語新增 `home_letter_*`、`home_enso_*`，刪掉沒人用的 `home_recent_posts`／`home_recent_notes`／`home_all_notes`。DESIGN.md 第 0 節乾筆線那列、第 5 節「首屏以下」已寫好。
> - 円相的筆：第一版每個節氣一段各自畫，接縫看得出一節一節、乾的地方像斷掉的虛線 → 改成整圈一筆（13 根筆毛、筆鋒那根一直在，沾墨的濃淡在節氣開頭慢慢換過去），只在今天的節氣切開用朱；起筆藏鋒。第一次看有 hydration 不符（筆畫座標跟著現在時間算，伺服器與瀏覽器差幾秒）→ 時間以小時取整、寬度濃度取兩位。
> - **驗證**：`tsc` 只剩別人那件的 `post-client-page.tsx` 沒用到的 `Link`；check:design 240（新檔沒有違規）；server `tsc` 通過；test 32／32。dev server 3004（另一個 session 開的；後端 3000 自己熱重載到新的 API）：1280 晝、1280 夜、375 晝、375 夜（沒有橫向捲動）；`/en`、`/ja` 1280 晝（英日句型、長篇名換行撐得住）；鍵盤聚焦一個「、」時圓心換成那篇（小暑《Caddy + CrowdSec …》）；從信裡的篇名點進文章、上一頁回首頁，円相照常寫好、點都在；重新整理後 console 沒有 hydration 或 key 錯誤。
> - **沒驗到**：「這個節氣還沒寫」「沒有想法／留言」那幾句（本機資料都有，只照程式推）；捲到才寫出來的過程沒逐格看（只看到寫完）；減少動態效果；滑鼠滑過的畫面沒截到（模擬器的游標位置對不上，改用鍵盤聚焦確認）；英日的夜與手機。

### 階段 15：轉場（墨洇）

- [x] 新的 `lib/page-depth.ts`：DESIGN.md 第 7 節的深度表＋nav 順序，算出同層左右／往深處／回淺處
- [x] 一層負責所有換頁，取代 `post-transitions.ts` 的 unroll / roll-up / turn-page 與 `page-enter.ts` 的 list
- [x] 錨字移位沿用 view-transition-name 機制，日記、專欄也接上；日記內頁、專欄頁補上轉場
- [x] 模糊的行數上限、低階裝置只淡入
- [x] framer-motion 的 spring 對齊動態 token
- [x] 中斷（一捲、一按鍵、再點一次、上一頁／下一頁鍵）；減少動態效果只淡入

> 完成（2026-10-30），等站主同意。
> - **方向**：`lib/page-depth.ts`（純函式＋`page-depth.test.ts` 9 個測試，含 `/en`、`/ja`、子列表、上一篇／下一篇）。深度不同→上下；同層不同區→照 nav 第一欄；同區子列表→照 nav 第二欄（`place-model.ts` 把順序交給 `setNavChildOrder`）；內頁之間→連結 `rel=next/prev`，沒有就比日記 id（新的是下一篇），都沒有當往前；同一頁（篩選、分頁）、不認得的頁→只淡入。
> - **轉場層**：新的 `lib/page-transition.ts` 取代 `post-transitions.ts`（已刪）。View Transition types `ink`＋`ink-left|right|down|up` 或 `fade`；舊頁的 root 截圖蓋在上面 200ms ease-in 暈開（blur 5px、位移 10／6px），新頁截圖不動、是活的畫面。`lib/page-enter.ts` 改寫：`_layout` 每次換頁都排新頁的行（標題的 header、`.ink-row`、`[data-enter]`、內頁內文各段），從 110ms 起每行 24ms、第 9 行以後一起出，每行 340ms、blur 4px→0、位移 12／6px；同時模糊最多 9 行。回首頁不再特例，首頁字層標了 `data-enter`，鳥居照常自己畫、水面照常 `afterLoadIdle` 後建，截圖不含 WebGL 殘影。header 與導覽的墨（新命名 `nav-ink`）不截圖，直接是活畫面。數值都從 `lib/motion.ts`（新增 `SHIFT`、`BLUR`、`BLUR_MAX_LINES`、`TRANSITION`，CSS 同名變數由 motion.test 比對）。styles.css「展卷」整節換成「墨洇」；切語系（整頁重載）用 `@view-transition` 只淡入。
> - **錨字**：`anchorProps(key)`／`anchorTitleStyle(key)`，點下去時由全域點擊掛名字；回列表時只有「從那篇離開」那一次掛著。接上：文章列表、分類、日記列表與最新一篇、專欄總表、專欄裡的日記、首頁最近文章／日記；內頁 h1：文章、日記、專欄。舊小字先淡掉、新大字稍晚浮出，不交疊。
> - **刪掉／改掉**：`post-transitions.ts`、`list-pages.ts` 的 `isSceneSwap`、日記的 `.note-card-enter`、專欄頁 `topic-notes-list` 自己的 framer 進場、沒人用的 `config/spring.ts` 與 `components/animation/text.tsx`。TOC、筆記時間線、留言、FAB、MDX 進度條、捲動進度改用 `TRANSITION`，捲動進度拿掉 `useSpring`。
> - **低階／中斷／減少動態**：`deviceMemory`<4、核心<4、或觸控＋短邊<640（手機）→ `html[data-motion-lite]` 不模糊。一按、捲、按鍵直接跳到結果；上一頁只跳過按之前在播的那一次（原本會把上一頁自己的轉場也跳掉）。減少動態效果走 `fade`（150／200ms），不排行進場。
> - **驗證**：typecheck（check:design 269，新檔沒有違規）、test 47／47。內建瀏覽器在背景被節流，改用 Playwright＋無頭 Edge 打 3004：桌機 1280 晝與手機 375 夜，nav 六區左右、友鏈⇄朋友圈、列表→文章→上一頁、分類→文章、文章→文章、分類⇄分類、篩選（fade）、日記列表→內頁→側欄另一篇→回列表、日記→專欄總表、首頁⇄最近文章：types、方向、行的延遲都對，換頁後沒有殘留 class／變數；console 只有友鏈外部頭像的 404／逾時。換頁中途截圖看過錨字與首頁銜接。
> - 背景跑完的三語：`/en`（桌機晝）、`/ja`（手機晝）、中文（桌機夜）各一輪（日記、首頁、文章、上一頁）方向與殘留都正確；切語系是整頁重載，測試腳本抓不到跨文件的淡入，沒確認。
> - **沒驗到**（站主說跳過）：切語系的淡入、中斷與減少動態效果的實測、低階裝置與真手機、本機沒有專欄（專欄頁的錨字沒實際點到）、站主親眼看的速度體感。
> - **站主回饋：日記換頁卡** → 日記內頁（`/notes/:id`）改回原本的做法：進出日記內頁不做 View Transition、不排墨洇進場（`page-transition.ts` 的 `skipsInk`，`_layout` 同步略過），信箋用原本的 `.note-card-enter`（500ms 由下往上浮起，減少動態效果時只淡入）。日記列表、專欄不變。錨字在日記內頁因此不會動。沒在瀏覽器實測。

**完成條件**：每一種換頁都實際點過；晝夜、手機、桌機；換頁體感不比現在慢；站主同意。

### 階段 16：各頁字層

一頁一頁來，每頁先出示意圖：
- [x] 文章列表、分類、日記、專欄、想法、時間線（拿掉便條紙、紙膠帶、庭）＋分類總表 `/categories`
  > 做完（2026-11-01），等站主看。沒有另外出示意圖：照 DESIGN.md 第 8 節「日期＋標題＋摘要的列，列之間只靠留白」直接刻在網站上。
  > - **共用字層** `components/layout/list-parts.tsx`：`ListHeader`（上一層小字＋標題＋一行說明）、`GroupMark`（年份或月份大字 `--ink-4`＋小字）、`ListRow`（左邊日期與節氣、右邊標題／摘要／meta；標題的連結撐滿整列）。標題 `--ink-1`、摘要 `--ink-2`、日期與 meta `--ink-3`；滑過那一列標題轉朱。墨分乾濕收成兩階：今年寫的 `--ink-1`、更早的 `--ink-2`（`oldProps` 標 `data-old`，styles.css「列表的一列」）。列之間的虛線、左邊的直線、滑過的朱色長條與漸層底線都拿掉。
  > - **節氣小字**（`written-season.tsx` 的 `TermMark`、`WrittenOn`）改成 `--ink-3` 的字，不再用節氣色（第 1 節：節氣色只給墨暈）；`MONTH_NAMES`（寫死的「十月 · 陽月」）刪掉，月份改用 dayjs 依語系的 `MMMM`。
  > - **各頁**：文章列表（側欄與手機折疊區拿掉毛玻璃卡片、圓角框；排序與篩選的所在用朱；載入中改一行字，不再是灰色骨架）；分類（`/categories/$slug` 跟文章列表同一套列，依年份分段，標題改用分類的名字而不是 slug）；**新的分類總表 `/categories`**（跟文章列表同一個 query，依分類分段、篇數多的在前，每類最近三篇＋「全部 N 篇 →」；兩欄，手機一欄；深度 2，`page-depth.ts` 與測試補上；nav 的「其他 N 類 →」改連過來）；日記（最新一篇拿掉虛線左框與往下淡出的遮罩，改成只露出開頭兩段；撕下的日曆紙 `calendar-leaf.tsx` 刪掉，日期直接寫在左邊，同一天的第二篇起只寫時刻；書籤改成標題後一點朱；寫作足跡月曆拿掉毛玻璃卡片與圓點底色，有日記的日子濃墨加底線、今天朱色）；想法（便條紙＋紙膠帶拿掉，最新一則寫大一點直接在紙上，其他照月份分段、日曆紙同上）；時間線（拿掉直線與滑過的長條；年份大字、月份小字、一列一篇；上面的數字改濃墨、節氣用朱）；專欄總表（卡片與色點拿掉，一個專欄一列）、專欄頁（色點拿掉，跟時間線同一套）。
  > - **刪掉**：`components/garden/`（庭的畫層）、`lib/list-pages.ts`（`gardenFor`、`isListPath`）、`lib/season-spec.ts` 與它的測試（`inkDryness`、耙紋、苔色、霧，只剩庭在用；`package.json` 的 test 跟著改，test 47 → 30）、`components/calendar-leaf.tsx`、`categories/-components/categories-timeline.tsx`、styles.css 的庭、墨分乾濕、`.timeline-list`、`.timeline-indicator`、`.sao-timeline`。**時間線的預覽彈窗**（`components/preview/`，點時間線的一列跳出有框有陰影的文章預覽）整個拿掉，現在點了直接換頁走墨洇——超出元素預算，站主若想留要說。
  > - **i18n**：重寫時順手把這幾頁寫死的中文換成三語字串（分類、時間線、專欄的標題與「共 N 篇」、空狀態、時間線的四個數字說明）：新增 `list_loading`、`categories_*`、`page_categories_description`、`timeline_*`、`topics_count`、`topics_empty`、`topic_notes_empty`、`notes_bookmark`。區塊名稱的 key 沒動（階段 17）。
  > - **驗證**：`pnpm --filter tan-blog typecheck`（tsc＋check:design，269 → 254 處，新檔沒有違規）、`pnpm --filter tan-blog test` 30／30。dev server `tan-blog-alt` 3024（3004 是別的 session 的）：1280 夜看過文章、分類總表、日記、想法、時間線、專欄總表、分類頁；1280 晝看過分類頁、日記；375 晝看過文章、時間線，沒有橫向捲動。文章列表 → 文章 → 上一頁，換頁正常、沒有殘留的進場樣式；量過 `data-old` 的列標題是 `--ink-2`。console 只有 3024 打 API 的 CORS（之前就有）。
  > - **沒驗到**：本機只有 3 個分類，nav 的「其他 N 類 →」沒出現，只確認連結改了；本機沒有專欄，專欄頁只看到空狀態；三語只看了中文；滑過轉朱只看了 class，沒錄滑過的畫面。
  > - **站主：有點單調**（2026-11-02）→ 討論後走「有氣氛一點，加一點熱鬧」，先只在文章列表試做，等站主看：
  >   - **紙紋**（全站）：事先畫好的纖維圖 `public/paper-fiber.svg`（`scripts/paper-fiber.mjs` 固定種子產生，51KB、480px 無縫拼貼，只有 alpha），styles.css 的 `body::before` 固定在視窗當 mask、顏色用 `--foreground`（晝 7%、夜 6%）。不是濾鏡、不跟著捲，只合成一次。這是階段 13 留下的「全站紙紋另外決定」。
  >   - **題字**：`ListHeader` 的 `mark`，這一區的名字直書、用 `--ink-5`。手機貼在頁首右邊；1280 以上固定在右邊空白，捲動時慢慢往上走（`animation-timeline: scroll()`，不支援或減少動態效果就不動）。styles.css「題字」。
  >   - **頭條**：沒在篩選時，最上面那篇（置頂的第一篇，沒有置頂就是最新一篇）標題放大到 2rem、摘要露四行，上下多留白。
  >   - **年份大字**：從 `text-4xl` 放大到 `text-6xl`，1280 以上往左掛出頁邊。
  >   - 看過：1280 晝夜、375 夜（沒有橫向捲動）；typecheck、test 30／30。還沒套到其他列表頁、DESIGN.md 還沒改（站主同意後再改第 1、8 節）。
  >   - **站主回饋**：寬度不一、兩個「文章」違和、置頂為什麼放大 → 年份不再往左掛出頁邊（只留放大），跟其他字同一條左邊線；**題字就是標題**：`ListHeader` 改成 `vertical`，頁標題直書、濃墨（`.page-title`，外層管位置與捲動、裡面的 h1 給換頁進場），左上只留說明與篇數，不再有第二個「文章」；手機浮在頁首右邊，1280 以上固定在右邊空白、捲動時慢慢往上走。頭條拿掉，置頂只靠朱色「置頂」小字。看過 1280 夜、375 夜，列表 → 文章 → 上一頁正常、沒有殘留的進場樣式。
  >   - **站主：排版越來越奇怪，標題可以放在 nav 那個點旁邊** → 直書題字整個拿掉（styles.css「題字」刪掉）。區名寫在右上墨點左邊（`site-nav.tsx`，`font-display` 17px、`--ink-2`，滑過轉朱、點了回那一區的首頁；首頁不寫；打開選單時淡掉讓給選單；子頁面如分類頁也寫所屬的區「文章」）。各區首頁的 h1 改成只給螢幕閱讀器（`ListHeader` 的 `titleInNav`），畫面上只留一行說明；子頁面（分類、專欄）照舊有自己的大標題。看過 1280 夜、1280 晝（含打開、收起選單）、375 晝；typecheck、test 30／30。
  > - **站主：其他頁單調**（2026-11-02）→ 討論後排了三樣，一樣一樣給站主看：想法的皺紙 → 日記的落款日期 → 時間線「一筆寫到乾的線」（線的濃淡就是寫作的勤惰，每個節氣一筆；點是書法的「、」，不是圓點）。
  >   - **想法：最新一則寫在揉過又攤開的紙上**（`thinking/-components/crumpled-paper.tsx`）。DESIGN.md 寫「沒有擬真材質」，這張是站主要的例外，做法守住紙與墨：不用光影、陰影、漸層，隨機撒點 Delaunay 三角化成一片片小面，每面只平塗一層很淡的 `--foreground`（最多 5.5%），濃淡由每個點的高低算（朝左上的面亮），明暗差大的兩面之間畫極淡的摺痕，另有兩道揉之前對折過的主摺痕；紙邊沿路起伏不直。形狀由那一則的 id 決定（SSR 與瀏覽器一樣），畫在 260×100 再拉成元素大小。第一版用規則格子切三角，看起來像 low-poly 圖，改成隨機撒點。看過 1280 晝夜、375 晝；typecheck、test 30／30。站主同意（2026-11-02），DESIGN.md 第 0 節元素預算加一列「皺紙」、第 1 節記下這個例外，紙紋也寫進第 1 節的「紙」。
  >   - **日記：日期寫成信的落款**（`notes-journal.tsx` 的 `hanDay`）：中文介面左邊的日子改成漢字、濃墨（二十、廿三、卅一），後面接一個淡的小「日」，下面是時刻（時刻從 meta 那一行移上來）；同一天的第二篇起只寫時刻。英日介面照舊數字＋星期（量過 `/en/notes` 是「20/Mon」）。第一版字小又淡、像註腳，放大成 `--ink-1`；**站主：直書效果不好** → 改橫排「二十日」（`text-lg`／`sm:text-xl`，手機剛好塞滿 3.5rem 的日期欄，量過 49px）。看過 1280 夜、375 夜（沒有橫向捲動）；typecheck、test 30／30。
  >   - **時間線：一筆寫到乾的線**（`timeline/-components/brush-line.tsx`）：每年的列表左邊留一欄畫線，一個節氣一筆、每到新節氣重新沾墨——那個節氣寫得多就飽、黑、粗，寫得少就乾、細；同一節氣往下越乾；中間整個節氣沒寫就只剩一條枯筆。SVG 畫七根平行的筆毛，中間那根不斷（乾到底也留細線），其他順著筆勢長段地斷開就是飛白，寬度順著筆勢慢慢鼓縮。每篇一個書法的「、」（`BrushDot`，旋轉與大小由 id 決定；文章 15px、日記 11px），濃墨、去年以前 `--ink-2`、滑過那一列轉朱（styles.css「時間線」）。位置量每個點的中心，ResizeObserver 跟著換行重量。節氣小字只在換節氣的那一列寫。第一版筆毛一格一格隨機斷，看起來像條碼、只有一兩篇的節氣淡到看不見，改成長段斷開＋中間一根不斷。看過 800 寬夜晝（1:1 放大看筆觸）、1280 夜、375 晝；typecheck、test 30／30。
  >   - **站主：統一叫「時光」、想看動畫** → 中文的 `page_timeline_title` 改成「時光」（nav 本來就是），DESIGN.md 第 3 節表格跟著改（英日不變）。線加上捲到才寫出來：每一年捲進畫面（下緣往上 15%）時，線由上往下等速露出（`clip-path`，時間 0.9 秒＋每 700px 一秒、最多 3.6 秒），每個「、」在筆經過時從暈開收乾落下（延遲照點的位置算）；只寫一次，減少動態效果直接是寫好的；伺服器畫的頁面不藏，JS 掛上 `data-tl` 之後才藏（styles.css「時間線」）。1280 晝看過寫到一半的兩格；typecheck、test 30／30。
  > - **留給後面**：日記最新一篇的內文開頭有一個大的首字（`.note-content` 的首字放大），跟日記內頁一起看（下一項）；搜尋命中的赭黃螢光筆（`.mdx-mark`）跟 MDX 區塊一起審；右下角 FAB 的彩色圖示、底下的雲海（第 6 項）；英日介面裡分類名稱、日記的天氣心情是 API 給的中文（階段 17）。
- [ ] 文章與日記內頁（拿掉信箋的毛邊、疊紙、花木、朱印、紙紋；留干支落款；筆記標題跟文章同一套）
  > 進行中（2026-11-02）。先補完上一項：「區名寫在墨點旁、不另寫大標題」（`titleInNav`）站主同意套到日記、想法、時光。
  > - **信箋拿掉**：`components/letter-paper.tsx` 只留 `LetterSignature`——一行字的落款「丙午年　霜降／唯一　書」，節氣用朱、其他是墨，沒有朱印；styles.css 的「四季信箋」整節（毛邊遮罩、疊紙、紙紋、文武線框、花木、朱印，約 18KB）刪掉。文章頁、日記頁、編輯器預覽（`editor-preview.tsx`）的內文直接寫在紙上。
  > - **筆記標題**（`note-header.tsx`）跟文章同一套：`font-display` 3xl／4xl、`--ink-1`，下面一行 `WrittenOn`（寫於 日期・節氣）＋天氣、心情（改用 `notes_weather`／`notes_mood` 三語字串）；拿掉 `font-bold`、daisyUI 殘留（check:design 的 daisyui 歸零）與時鐘圖示。標題跟文章頁一樣從頁頂 120px 起。
  > - **日記內頁改走墨洇**（站主選乙，條件是左邊清單的動畫不能卡、不能被改到）：刪掉 `page-transition.ts` 的 `skipsInk` 與 `.note-card-enter`。左邊的日記清單（`note-left-sidebar.tsx`）掛 `view-transition-name: note-rail`，跟 header、導覽的墨一樣不截圖、直接是活畫面（styles.css「墨洇」），清單自己的 framer 動畫（`note-timeline*.tsx`，站主調過的）一行都沒動。量過幀間隔：日記列表 → 日記內頁最長 41ms、日記 → 左邊清單點另一篇最長 36ms，沒有超過 50ms 的幀；換頁後清單留在原位。
  > - 驗證：typecheck（check:design 254 → 241）、test 30／30；1280 晝看過日記內頁兩篇、文章內頁；重新整理後 console 沒有錯誤（改到一半時 HMR 有一次暫時的 `skipsInk` 匯入錯誤，重新整理後沒有）。
  > - **站主：全拿掉太單調** → 討論三案（全部還原／留一部分／改從字下手），站主選「留一部分」：信箋只留**朱色文武線箋框**（外粗內細，晝 55%、夜 40% 的 `--zhu`）與**落款的朱印**（白文方印，底是 `--zhu`、字是紙色，60px 小遮罩做斑駁）；疊紙、陰影、毛邊、紙紋、季節花木不回來。`LetterPaper` 只剩框，styles.css「信箋」一節重寫（寫死的顏色換成 token）。DESIGN.md 第 9 節還寫著「拿掉」，等站主看過再改。1280 晝看過文章、日記內頁。
  > - **站主：文章頁沒顯示分類、標籤、更新時間** → 標題下一行小字：寫於 日期・節氣、更新於 日期（隔天以後改過才寫，新字串 `post_updated_on`）、分類（連到分類頁）、#標籤（連到文章列表篩選），連結滑過轉朱。1280 晝看過兩篇。目錄（TOC）站主要重新設計，先討論方向。
  > - **文章頁的周邊（2026-11-02，站主選甲＋丁，再加上整合）**：
  >   - **分類朱印**（`components/post-reading/category-seal.tsx`）：標題右上一方白文朱印（直書分類名，點了去分類頁），跟文末作者名印一首一尾；寬螢幕的標籤在印左邊直書（最多 3 個，其餘「＋N」），手機的標籤回到標題下那一行。 → **站主改：不要直書，用留言區標題的擺法**：標題上方一行，左邊一方朱文方印（朱色雙線框、刻分類名第一個字），右邊橫寫分類名、下一行 #標籤（手機、桌機一樣，標題下那行不再放標籤）。1280 夜看過。
  >   - **眉批目錄**（`components/toc`）：頁邊淡墨小字，第一層 `--ink-2`、更深 `--ink-3`，讀到的那一節轉朱、左邊一小筆朱跟著移；拿掉圓角色條。文章頁的目錄不再自己畫進度圓圈（`showProgress={false}`，日記頁照舊），目錄太長就在自己的範圍裡捲，不壓到下面的閱讀區塊。
  >   - **桌機閱讀區塊**（`reading-panel.tsx`）：目錄底下、離畫面下緣 15rem，整欄 sticky（捲到文末就停）：約幾分鐘讀完＋百分比、一條細墨線的進度、蓋印與「N 人蓋印」、蓋過的讀者、「寫留言 →」。
  >   - **蓋印取代按讚**（`stamp.tsx`、`use-stamps.ts`；舊的 `post-like-button.tsx` 刪掉）：只有登入的讀者能蓋（訪客看到「登入後可以蓋印 →」）；還沒蓋是朱色虛線方框直書「蓋印」，蓋下去自己的印從上方壓下來；讀者的印是彩色頭像裁成微歪的方印、朱框（沒頭像就刻名字第一個字）。文末落款底下排著讀者的印。API 的 `post.getLikes` 多回 `readers`（最近 12 位，名字與頭像，`packages/api/src/routers/post.ts`）。
  >   - **讀到一半就能留言**（`comment-dialog.tsx`，用 `@sao-blog/ui` 的 responsive-dialog：桌機置中、手機從底部拉起）：送出邏輯抽成 `comment/use-submit-comment.ts` 跟文末留言區共用；閱讀數還是只認文末的 `viewSentinelRef`。
  >   - **手機閱讀圓點**（`reader-dot.tsx`）：右下一個圓點（登入是自己的彩色頭像、訪客是讀到幾 %），外圈一圈墨越讀越滿；點開從底下拉起一張紙的抽屜（`@sao-blog/ui` 的 Drawer，不用墨暈，可往下拖收回）：閱讀時間與進度、目錄（點了收起再捲過去）、蓋印與讀者、寫留言（收起抽屜再開對話框）、看留言 ↓。文章頁的手機回到頂端 FAB 拿掉，由圓點取代。
  >   - 新字串：`stamp_*`、`reading_minutes`、`reading_open`、`comment_write`、`comment_read`、`post_updated_on`。
  >   - 驗證：typecheck、test 30／30；1280 夜：朱印與直書標籤、眉批目錄跟著讀到的節轉朱、閱讀區塊、文末落款與蓋印、「寫留言」開對話框；375 夜：圓點、抽屜打開的動畫與內容，沒有橫向捲動。重新整理後 console 沒有錯誤（改檔途中有一次 HMR 的 hook 錯誤）。
  >   - **站主回饋（2026-11-02）**：①寫留言、看留言都要在彈窗裡 → `comment-dialog.tsx` 改成放整個留言區（`CommentSectionContent` 匯出共用，寫和看都在裡面，跟文末同一個 query）；桌機頁邊的「寫留言」改成「留言區 →」。②手機要像靈動島的工具列，另寫一個元件、過渡要做好 → 新的 `reading-island.tsx` 取代抽屜（`reader-dot.tsx` 刪掉）：同一個形狀用 framer-motion 的 `layout` 變形（外框位置、大小、圓角一起補間，0.44 秒 `EASE.move`，裡面內容淡入稍移、晚 0.12 秒），圓點 → 工具列（頭像或 %｜目錄｜印｜留言區｜收起）→ 目錄面板或「這一篇」面板（閱讀時間、進度、蓋印與讀者；名字是標題），點外面、Esc、往下捲一段就收回圓點。紙底、`--ink-5` 髮絲線框，沒有陰影。375 夜實測：圓點→工具列、工具列→目錄、回工具列→這一篇、工具列→留言彈窗（完整留言區）都正常，中途截圖看得到外框在變形；console 沒有錯誤。新字串 `reading_about／toc／close／guest`、`stamp_glyph`。
  >   - **沒驗到**：本機沒登入，蓋印的壓下動畫、讀者頭像、留言對話框裡的表單都沒實際看到（只看到訪客版）；晝、英日沒看；留言對話框是 ui 套件預設樣子（有模糊的遮罩與卡片），還沒照元素預算改。
  > - 站主同意文章頁周邊與閱讀島（2026-11-02），DESIGN.md 第 0、6、7、8、9 節已照這階段定下的寫好（朱印、乾筆線、區名在墨點旁、信箋只留框與名印、蓋印、留言彈窗、閱讀島、note-rail）。
  > - **還沒做，站主要另開對話設計**：文章圖片的拍立得框、MDX 區塊元件照元素預算重審（`components/mdx/DESIGN.md`）、內文開頭的大首字（`.note-content` 的首字放大）、留言彈窗外框（ui 套件預設的模糊遮罩與卡片）；夜與手機的內頁、登入後有頭像的讀者印、英日都還沒看。
  > - **內頁後半（2026-11-02，另開對話）**：站主：圖片、其他區塊現在的樣子就不錯，有問題的是**表格**與**程式碼區塊**；先只做表格（程式碼的方向——拿掉卡片框、高亮改墨五階＋朱——還沒定）。
  >   - **表格：三線表**，等站主看：`components/mdx/index.tsx` 加 `table` 的 renderer，包一層 `.mdx-table`（寬的表格只有它自己橫向捲）；blocks.css「表格」：上下各一條 `--ink-2` 濃墨線、表頭下一條 `--ink-3` 細線、列之間 `--ink-5` 髮絲線，沒有底色和框。表頭 `font-display`、`--ink-3`、不加粗（原本是 prose 預設的粗體，夜裡還是寫死的純白）；內文 `--ink-1`、跟正文同大小（原本小一號）、數字等寬。
  >   - 驗證：check:design 沒有新增（241）、test 30／30；`tsc` 只有 `post-client-page.tsx` 沒用到的 `Link`（別的改動，不是這件）。3004 `/posts/component-kitchen-sink`：1280 夜、1280 晝、375 晝（沒有橫向捲動）；console 沒有錯誤。
  >   - 沒驗到：真的很寬的表格（kitchen-sink 只有三欄，塞長字串進格子時是換行、不是捲動）；英日。
- [ ] 留言（拿掉對話氣泡、膠囊按鈕）
- [ ] 友鏈（拿掉繪馬）、朋友圈（拿掉飛石）
  > 進行中（2026-11-03，另開對話）。飛石在刪 `components/garden` 時已經一起沒了，朋友圈沒有殘留。
  > - 討論：先提了「名錄列」三案，站主覺得太素、要新元素 → 再提三個從既有元素延伸的（甲 墨滴與漣漪＝墨暈、乙 印譜＝朱印、丙 游絲＝乾筆線），站主生了概念圖確認方向，並問為什麼不能有卡片 → **規則放寬**：DESIGN.md 第 1 節加「卡片」（一個獨立的東西可以包成卡片：紙底＋`--ink-5` 髮絲線框、小圓角，滑過框轉淡朱；不用陰影、漸層、毛玻璃；列表的一列不用、卡片不疊卡片）。走甲。
  > - **友鏈（做好，等站主看）**：
  >   - 一位朋友一張卡片（`friends/-components/friend-grid.tsx`）：上面是他的**墨滴**（`ink-drop.tsx`：淡墨的洇痕、稍濃的一團、三點細墨，形狀由站名＋網址算，同一位每次一樣；頭像裁成跟墨一樣不圓的形狀放在墨裡，平時降一點彩度，滑過透出原色；頭像載好之前或載不到都寫站名第一個字（外站頭像可能卡很久），SSR 時就載不到的圖用 ref 補判）。朋友圈裡最近一篇離現在越近，墨外的漣漪越多（兩週內三圈、兩個月兩圈、一年一圈）。下面站名 `--ink-1`、網址 mono `--ink-3`、介紹 `--ink-2`（三行），最下面一條髮絲線後「最近〈標題〉日期」連到那篇。站名的連結撐滿整張卡；Tab 先停站名、再停最近那篇；聚焦時整張卡一圈朱色外框。滑過或聚焦：框轉淡朱、站名轉朱、墨洇開一點、泛出一圈朱色漣漪（1.4 秒一次，減少動態效果時直接停在淡朱的一圈）。寬螢幕三欄（≥30rem 兩欄），手機一欄、墨滴在左字在右。（原本最後一張是虛線的「申請友鏈 ↓」卡，站主第一次看完後拿掉：三位朋友時它孤零零落在第二排，而且頁首和下面的表單已經有入口。）
  >   - 頁首用 `ListHeader` 的 `titleInNav`（區名寫在墨點旁），說明一行＋三個去處（朋友圈 →、隨機拜訪 ↗（從原本的外框按鈕移上來）、申請友鏈 ↓）。分組目錄、搜尋（朋友 > 12 才出現）改成字與髮絲線欄位。
  >   - **申請表單**（`friend-apply-form.tsx`）：一張卡片；左邊「你的墨滴」，填了站名墨就成形、頭像網址填好頭像浮進墨裡，送出後留著、多一圈漣漪、寫「已送出，等站主審核」。欄位只有底下一條髮絲線、聚焦轉朱（styles.css `.ink-field`）；必填星號用朱；勾選框 `accent-zhu`；送出是文字按鈕「送出申請 →」下面一筆細朱；結果訊息墨／朱（原本是翡翠綠）。不再用 ui 套件的 Input、Button、Checkbox。
  >   - **刪掉**：繪馬、繪馬掛、願文紙條（毛玻璃）、奉納預覽、`ema-dry` 濾鏡，styles.css「友鏈：繪馬掛」整節（約 210 行）換成「友鏈：墨滴」與 `.ink-field`。字串改值：`friends_apply_title`／`apply_jump`／`offer`／`offer_preview`／`offered`（三語，不再提繪馬、奉納）。
  >   - 驗證：`tsc` 只有別人那件的 `post-client-page.tsx` 沒用到的 `Link`；check:design 241 → 240（友鏈沒有違規）；test 30／30。3004：1280 夜、1280 晝、375 晝（沒有橫向捲動）；表單打字時墨滴與頭像即時出現、欄位聚焦轉朱；鍵盤 Tab 站名 → 最近那篇、聚焦外框；友鏈 → 朋友圈 `ink-down`、上一頁 `ink-up`；`/en/friends` 英文撐得住。console 只有朋友外部頭像的 404／逾時（之前就有）；改檔中途 dev server 的 SSR 卡在舊版造成 hydration 不符，重開後沒有。
  > - **改走丙「游絲」**（2026-11-03 站主看了甲：「不好看」「太死板」，選丙）：做了三版——(1) 站名大字錯落、一筆垂直串過：站主說線太假、字太大、線卡卡的不順；(2) 照站主的概念圖做橫貫波浪、頭像固定位置：站名被截斷，站主說「概念一樣就好，要考慮 UI 的可能性」；(3) 現在這版：格子排（`@container`，一排三欄／窄版兩欄），站名在頭像下面完整換行；頭像依站名上下錯開；`yousi.ts` 的 `through`（Catmull-Rom）穿過量到的頭像中心、`brush` 算有筆壓的輪廓，捲到由左往右寫出。介紹在寬版是滑過浮出的小卡、窄版寫在名字下。刪了 `ink-drop.tsx`、`friend-grid.tsx`；styles.css「友鏈：墨滴」換成「友鏈：游絲」；`friends_offer` 刪掉、`friends_offer_preview` 改「你的名字」。看過 1280 晝、375 晝（無橫向捲動）、滑過小卡。沒看：夜、日文、很多位朋友／多組、鍵盤 Tab 進小卡、減少動態效果。朋友圈的小漣漪計畫作廢，等友鏈定了再想。
  > - **朋友圈（做好，等站主看）**：第一版（甲＋乙：頁邊小印＋漣漪、印譜篩選）站主說「差的有點多」，給了概念圖 → 現在這版：`circle-feed.tsx` 是一條垂直游絲（量每滴墨的中心，`through`＋`brush`）串起每篇，線上一滴墨＋扁漣漪（四／三／二圈，最新的朱），右邊 `FriendAvatar`（從友鏈借）、名字、《標題》、相對時間（`Intl.RelativeTimeFormat`）；篩選改原生 `<select>`（朋友再多都不佔版面）。拿掉月份分組、印譜、`FriendSeal`。新字串 `fcircle_count`／`fcircle_filter`／`fcircle_all_friends`，刪 `fcircle_all`／`fcircle_expand`／`fcircle_collapse`／`fcircle_link_friends`。看過 1280 晝、375 晝（無橫向捲動）。沒看：夜、日文、選單切換後的游絲重畫、很多篇按「再看更多」、減少動態效果。
  >   - 沒驗到：本機只有 3 位朋友、一個分組，多人時的分組目錄、搜尋、很多張卡沒看到；沒實際送出申請（不想在後台留測試資料）；日文、375 夜、減少動態效果沒看。
  > - **朋友圈**：等友鏈同意後再做（計畫：換成 `GroupMark`／`ListRow`，每篇日期旁一個作者那滴墨的小漣漪；作者篩選改成字；頁首有自己的標題、上面小字「友鏈」）。
- [ ] 登入、404、載入
- [ ] 拿掉雲海、`.glass`、`components/garden`

**完成條件**：每頁晝夜、手機、桌機各看一次；站主逐頁同意。

### 階段 17：三語命名與內容語言

- [ ] 區塊名稱統一成 DESIGN.md 第 3 節的 key；英文的日記改 Journal
- [ ] 寫死的中文改 i18n：專欄、時間線的頁標題；「天氣」「心情」（`note-header.tsx`、`timeline.tsx`、`topic-notes-list.tsx`、`article-preview-content.tsx`）
- [ ] 沒翻譯的內容：列表小標＋內頁說明（先看 `content-locale-notice.tsx` 能不能直接用）
- [ ] 內容的 `lang` 屬性，字型跟著換

**完成條件**：三語每頁都看過；沒有寫死的中文；站主同意。

### 階段 18：全站檢查

- [ ] DESIGN.md 第 11 節的檢查清單逐頁跑一遍：三語 × 晝夜 × 375px／1280px
- [ ] 真的開減少動態效果看一次；手機實機看捲動、水面與轉場

**完成條件**：站主同意後才 commit 整份第三輪。
