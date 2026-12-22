import {
  HeadContent,
  Link,
  ScriptOnce,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import { Toaster } from '@sao-blog/ui/components/toast'
import { ThemeProvider, THEME_INIT_SCRIPT } from '../components/theme-provider'

import { getLocale } from '#/paraglide/runtime'
import { m } from '#/paraglide/messages'

import appCss from '../styles.css?url'
import { RouteError } from '../components/route-error'
import { ResonanceField } from '../components/field/resonance-field'
import { siteDescription, siteName } from '../lib/seo'

import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: siteName(),
      },
      {
        name: 'description',
        content: siteDescription(),
      },
      {
        property: 'og:site_name',
        content: siteName(),
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        href: '/favicon.ico',
      },
      {
        rel: 'sitemap',
        type: 'application/xml',
        href: '/sitemap.xml',
      },
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: siteName(),
        href: '/rss.xml',
      },
    ],
    scripts: umamiScripts(),
  }),
  notFoundComponent: NotFound,
  errorComponent: RouteError,
  shellComponent: RootDocument,
})

// Umami 分析（對應 mdx-blog 的 umami-analytics.tsx）。只在 production build 載入，
// 避免本機開發的瀏覽紀錄灌進正式站的統計。
// fetchpriority=low：統計不影響畫面，不跟 CSS、字體、首屏圖片搶頻寬
const UMAMI_ORIGIN = 'https://umami.sao-x.com'
const UMAMI_WEBSITE_ID = '4253ebc1-faea-4497-9376-bd2263a78bb9'

function umamiScripts() {
  if (!import.meta.env.PROD) return []
  return ['script.js', 'recorder.js'].map((file) => ({
    src: `${UMAMI_ORIGIN}/${file}`,
    defer: true,
    fetchPriority: 'low' as const,
    'data-website-id': UMAMI_WEBSITE_ID,
  }))
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-sm tracking-widest text-muted-foreground uppercase">404</p>
      <h1 className="text-3xl font-light">{m.not_found_title()}</h1>
      <Link to="/" className="text-primary underline underline-offset-4">
        {m.not_found_back_home()}
      </Link>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={getLocale()}
      suppressHydrationWarning
    >
      <head>
        <ScriptOnce>{THEME_INIT_SCRIPT}</ScriptOnce>
        <HeadContent />
      </head>
      <body className="antialiased [overflow-wrap:anywhere]">
        <ThemeProvider>
          {/* 全站只有一個的共鳴場：在所有字的後面，換頁不重建（client only） */}
          <ResonanceField />
          <Toaster>
            {/* 字疊在場上面：場是 z-0 的 fixed canvas，這層排在它後面所以畫在上面
                （不用負 z-index：Chrome 第一次合成時負 z-index 的 WebGL 圖層會不見） */}
            <div className="relative z-0">{children}</div>
          </Toaster>
        </ThemeProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            {
              name: 'Tanstack Query',
              render: <ReactQueryDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
