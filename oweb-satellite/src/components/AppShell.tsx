import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { useAuth } from '@/lib/auth/auth-context'
import { oneIdFromUserMetadata } from '@/lib/oneid'

type AppShellProps = {
  title: string
  children: ReactNode
}

export function AppShell({ title, children }: AppShellProps) {
  const auth = useAuth()
  const handle = auth.user ? oneIdFromUserMetadata(auth.user) : null

  return (
    <div className="flex min-h-screen bg-[var(--bg-base)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--line)] bg-[var(--header-bg)] md:flex md:flex-col">
        <div className="sticky top-0 flex h-screen flex-col p-5">
          <p className="island-kicker">OWeb satellite</p>
          <h1 className="display-title mt-2 text-2xl font-bold text-[var(--sea-ink)]">Airbyte</h1>
          <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">Data pipelines for the workspace</p>
          <nav className="mt-8 flex flex-col gap-2 text-sm">
            <Link
              to="/dashboard"
              className="rounded-xl px-3 py-2 font-medium text-[var(--sea-ink)] no-underline hover:bg-white/60 [&.active]:bg-white/80"
            >
              Connections
            </Link>
            <Link
              to="/settings"
              className="rounded-xl px-3 py-2 font-medium text-[var(--sea-ink)] no-underline hover:bg-white/60 [&.active]:bg-white/80"
            >
              Settings
            </Link>
          </nav>
          <div className="mt-auto text-xs text-[var(--sea-ink-soft)]">
            {handle ? <p className="font-semibold">@{handle}</p> : null}
            {auth.user?.email ? <p className="truncate">{auth.user.email}</p> : null}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--header-bg)] backdrop-blur">
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Current view
              </p>
              <p className="text-lg font-semibold text-[var(--sea-ink)]">{title}</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://oweb.one/apps"
                className="hidden rounded-full border border-[var(--line)] bg-white/60 px-3 py-1.5 text-sm text-[var(--sea-ink)] no-underline sm:inline"
              >
                App Store
              </a>
              <button
                type="button"
                onClick={() => void auth.signOut()}
                className="rounded-full border border-[var(--line)] bg-white/60 px-3 py-1.5 text-sm text-[var(--sea-ink)]"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
