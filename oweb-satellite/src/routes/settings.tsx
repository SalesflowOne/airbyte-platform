import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

import { AppShell } from '@/components/AppShell'
import { useAuth } from '@/lib/auth/auth-context'
import { fetchOneIdHandle, oneIdFromUserMetadata } from '@/lib/oneid'
import { fetchMyWorkspaces } from '@/lib/workspace/workspace-queries'

export const Route = createFileRoute('/settings')({
  beforeLoad: async () => {
    const { requireAuthSession } = await import('@/lib/auth/route-guards')
    await requireAuthSession()
  },
  component: SettingsPage,
})

function SettingsPage() {
  const auth = useAuth()

  const { data: handle } = useQuery({
    queryKey: ['oneid', auth.user?.id],
    queryFn: async () => {
      if (!auth.user) return null
      return oneIdFromUserMetadata(auth.user) ?? (await fetchOneIdHandle(auth.user.id))
    },
    enabled: Boolean(auth.user?.id),
  })

  const { data: workspaces = [] } = useQuery({
    queryKey: ['workspaces', auth.user?.id],
    queryFn: () => fetchMyWorkspaces(auth.user!.id),
    enabled: Boolean(auth.user?.id),
  })

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-2xl space-y-6">
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-6">
          <p className="island-kicker">Identity</p>
          <h2 className="mt-2 text-lg font-semibold text-[var(--sea-ink)]">OneID</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--sea-ink-soft)]">Handle</dt>
              <dd className="font-medium text-[var(--sea-ink)]">{handle ? `@${handle}` : 'Not claimed'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--sea-ink-soft)]">Email</dt>
              <dd className="font-medium text-[var(--sea-ink)]">{auth.user?.email ?? '—'}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <p className="island-kicker">Tenancy</p>
          <h2 className="mt-2 text-lg font-semibold text-[var(--sea-ink)]">Workspaces</h2>
          {workspaces.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--sea-ink-soft)]">
              No OWeb workspaces found. Launch this app from the App Store after joining a workspace.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {workspaces.map((workspace) => (
                <li
                  key={workspace.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white/60 px-4 py-3 text-sm"
                >
                  <span className="font-medium text-[var(--sea-ink)]">{workspace.name}</span>
                  {workspace.id === auth.workspaceId ? (
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--lagoon-deep)]">
                      Active
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => auth.setWorkspaceId(workspace.id)}
                      className="text-xs font-semibold text-[var(--lagoon-deep)]"
                    >
                      Use this workspace
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-6 text-sm text-[var(--sea-ink-soft)]">
          <p>
            Billing and premium pipeline limits come from the OWeb workspace plan. Upgrade on{' '}
            <a href="https://oweb.one/billing">oweb.one/billing</a> — Airbyte does not take a second
            Stripe subscription.
          </p>
        </section>
      </div>
    </AppShell>
  )
}
