import { createFileRoute, Link } from '@tanstack/react-router'
import { orpc } from '@/lib/orpc'
import { HOME_TITLE, pageHead, websiteJsonLd } from '@/lib/seo'
import { currentContentLocale } from '@/lib/content-locale'
import { SOCIAL_LINKS } from '@/config/social'
import { m } from '@/paraglide/messages'

export const Route = createFileRoute('/_layout/(home)/')({
  loader: async ({ context }) => {
    const res = await context.queryClient.ensureQueryData(
      orpc.home.getHome.queryOptions({ input: { locale: currentContentLocale() } })
    )
    return res
  },
  head: () => ({
    ...pageHead({ title: HOME_TITLE, path: '/' }),
    scripts: [websiteJsonLd()],
  }),
  headers: () => ({
    'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=600',
  }),
  component: HomePage,
})

// 首頁（階段 1：素的）。階段 4 會變成場的中心（VOICE-PLAN.md）。
function HomePage() {
  const { data } = Route.useLoaderData()
  const works = data.timeline.items.slice(0, 8)
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 md:px-8">
      <h1 className="text-4xl font-medium text-ink-1">{m.home_hero_name()}</h1>
      <div className="mt-4 text-ink-2">
        <p>{m.home_hero_line1()}</p>
        <p>{m.home_hero_line2()}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-4 text-ink-2">
        {SOCIAL_LINKS.map((s) => (
          <a
            key={s.name}
            href={s.href}
            {...(s.href.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
            aria-label={s.name}
            title={s.name}
            className="hover:text-signal"
          >
            <s.icon aria-hidden="true" className="block size-[22px]" stroke={1.5} />
          </a>
        ))}
      </div>

      <section className="mt-16">
        <ul className="space-y-2">
          {works.map((w) => (
            <li key={w.id}>
              <span className="mr-3 font-mono text-xs text-ink-3">{String(w.createdAt).slice(0, 10)}</span>
              <span className="text-ink-1">{(w as { title?: string }).title}</span>
            </li>
          ))}
        </ul>
        <nav className="mt-8 flex gap-6 text-sm text-ink-2">
          <Link to="/posts" className="hover:text-signal">{m.home_all_posts()}</Link>
          <Link to="/thinking" className="hover:text-signal">{m.home_letter_thoughts()}</Link>
        </nav>
      </section>
    </div>
  )
}
