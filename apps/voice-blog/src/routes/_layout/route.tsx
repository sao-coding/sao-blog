import { Outlet, createFileRoute, useLocation } from '@tanstack/react-router'
import SiteNav from '../../components/layout/nav/site-nav'
import { PageScrollInfoProvider } from '../../components/providers/page-scroll-info-provider'
import { AdminShortcutProvider } from '../../components/providers/admin-shortcut-provider'
import { FABContainer } from '../../components/fab'

export const Route = createFileRoute('/_layout')({
  component: BlogLayout,
})

function BlogLayout() {
  const pathname = useLocation({ select: (l) => l.pathname })
  return (
    <div className="relative h-full">
      <PageScrollInfoProvider />
      <SiteNav />
      {/* 按 "." 快捷鍵會導到 /login?redirect=... 或直接進對應的 admin 編輯頁 */}
      <AdminShortcutProvider>
        {/* 沒有頁尾（2026-11-12 拿掉）：捲到底就是場；pb-40 留給桌機左下的 dock、手機右下的島。
            換頁時字淡入，場同時在走轉場（移動波源、俯身、抬頭）。
            data-field-content：場從這裡找內容欄，字底下的場退暗、信標不壓到字（lib/field/clear.ts） */}
        <div key={pathname} data-field-content className="fill-content page-enter pt-24 pb-40">
          <Outlet />
        </div>
      </AdminShortcutProvider>
      {/* 手機與平板的「回到頂端」收進島裡，這裡只留給桌機 */}
      <FABContainer className="max-lg:hidden" />
    </div>
  )
}
