// 導覽（階段 3，站主 2026-11-11 選定：共鳴信標＋閱讀島）。整站的「你在這裡」都是同一團波源。
// - 頂端只留站名、搜尋、讀者；不放一排連結，捲動時跟著頁面走掉。
// - 桌機（lg 以上）：場上每一區的波源旁邊立信標（FieldBeacons），左下一顆島（FieldDock）放完整清單。
// - 手機與平板：右下的島（SiteIsland），平常是一顆圓點＝目前那一區的波源；點開是六區一排，文章頁是閱讀工具列。
import { useEffect, useState } from 'react'
import { SearchIcon } from 'lucide-react'
import { m } from '#/paraglide/messages'
import { cn } from '@/lib/utils'
import { siteName } from '@/lib/seo'
import { useSearchStore } from '@/store/search-store'
import { openLoginDialog } from '@/store/login-dialog-store'
import { authClient } from '@/lib/auth-client'
import { LoginDialog } from '@/components/login-dialog'
import UserButton from './user-button'
import { SearchCommand } from './search-command'
import { NavLink, focusRing } from './nav-parts'
import { usePlaces } from './place-model'
import { FieldBeacons } from './field-beacons'
import { FieldDock } from './field-dock'
import { SiteIsland } from './site-island'

const toolText = cn('flex items-center gap-1.5 text-ink-3 transition-colors hover:text-ink-1', focusRing)

export default function SiteNav() {
  const places = usePlaces()
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
          <NavLink href="/" className={cn('font-medium text-ink-1', focusRing)}>
            {siteName()}
          </NavLink>
          <div className="flex items-center gap-5 text-sm">
            <SearchEntry />
            <ReaderEntry />
          </div>
        </div>
      </header>
      <FieldBeacons places={places} />
      <FieldDock places={places} />
      <SiteIsland places={places} />
      <span className="hidden">
        <SearchCommand />
      </span>
      <LoginDialog />
    </>
  )
}

function SearchEntry() {
  const setOpen = useSearchStore((s) => s.setOpen)
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={m.search_open()} className={toolText}>
      <SearchIcon aria-hidden className="size-[18px]" />
      <span className="max-sm:hidden">{m.search_open()}</span>
    </button>
  )
}

function ReaderEntry() {
  const { data: session } = authClient.useSession()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (mounted && session?.user) return <UserButton />
  return (
    <button type="button" onClick={() => openLoginDialog()} className={toolText}>
      {m.reader_login()}
    </button>
  )
}
