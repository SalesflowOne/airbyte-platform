import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'

import { AppShell } from '@/components/AppShell'
import { createConnection, listConnections } from '@/lib/airbyte/connections'
import { ensureWorkspaceLink } from '@/lib/airbyte/workspace-link'
import { useAuth } from '@/lib/auth/auth-context'
import { fetchOneIdHandle, oneIdFromUserMetadata } from '@/lib/oneid'
import { fetchMyWorkspaces } from '@/lib/workspace/workspace-queries'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    const { requireAuthSession } = await import('@/lib/auth/route-guards')
    await requireAuthSession()
  },
  component: DashboardPage,
})

function DashboardPage() {
  const auth = useAuth()
  const queryClient = useQueryClient()
  const workspaceId = auth.workspaceId
  const [name, setName] = useState('')
  const [sourceName, setSourceName] = useState('')
  const [destinationName, setDestinationName] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId) return
    void ensureWorkspaceLink(workspaceId)
  }, [workspaceId])

  const { data: workspaces = [] } = useQuery({
    queryKey: ['workspaces', auth.user?.id],
    queryFn: () => fetchMyWorkspaces(auth.user!.id),
    enabled: Boolean(auth.user?.id),
  })

  const currentWorkspace = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0]

  const { data: handle } = useQuery({
    queryKey: ['oneid', auth.user?.id],
    queryFn: async () => {
      if (!auth.user) return null
      return oneIdFromUserMetadata(auth.user) ?? (await fetchOneIdHandle(auth.user.id))
    },
    enabled: Boolean(auth.user?.id),
  })

  const { data: connections = [], isLoading, error } = useQuery({
    queryKey: ['connections', workspaceId],
    queryFn: () => listConnections(workspaceId!),
    enabled: Boolean(workspaceId),
  })

  const createMut = useMutation({
    mutationFn: () =>
      createConnection({
        orgId: workspaceId!,
        name,
        sourceName,
        destinationName,
        createdBy: auth.user?.id,
      }),
    onSuccess: async () => {
      setName('')
      setSourceName('')
      setDestinationName('')
      setFormError(null)
      await queryClient.invalidateQueries({ queryKey: ['connections', workspaceId] })
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : 'Could not create connection')
    },
  })

  function handleCreate(event: FormEvent) {
    event.preventDefault()
    if (!workspaceId) return
    if (!name.trim()) {
      setFormError('Give this connection a name')
      return
    }
    createMut.mutate()
  }

  if (auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[var(--sea-ink-soft)]">
        Loading…
      </div>
    )
  }

  if (!workspaceId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)] px-4">
        <div className="max-w-md text-center">
          <h1 className="text-lg font-semibold text-[var(--sea-ink)]">No workspace selected</h1>
          <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
            Launch Airbyte from the OWeb App Store to bind your workspace, or sign in with a workspace
            member account.
          </p>
          <a
            href="/login"
            className="mt-4 inline-block text-sm text-[var(--lagoon-deep)] underline-offset-4 hover:underline"
          >
            Back to sign in
          </a>
        </div>
      </div>
    )
  }

  return (
    <AppShell title="Connections">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-6">
          <p className="island-kicker">Workspace</p>
          <h2 className="mt-2 text-xl font-semibold text-[var(--sea-ink)]">
            {currentWorkspace?.name ?? 'OWeb workspace'}
          </h2>
          <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
            {handle ? `@${handle}` : auth.user?.email} · OneID satellite
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <h3 className="text-base font-semibold text-[var(--sea-ink)]">New connection</h3>
          <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
            Register a source → destination pair for this workspace. Sync workers stay on the Airbyte
            backend; this satellite stores the workspace catalog.
          </p>
          <form onSubmit={handleCreate} className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Connection name"
              className="rounded-xl border border-[var(--line)] bg-white/70 px-3 py-2 text-sm outline-none focus:border-[var(--lagoon)]"
            />
            <input
              value={sourceName}
              onChange={(event) => setSourceName(event.target.value)}
              placeholder="Source"
              className="rounded-xl border border-[var(--line)] bg-white/70 px-3 py-2 text-sm outline-none focus:border-[var(--lagoon)]"
            />
            <input
              value={destinationName}
              onChange={(event) => setDestinationName(event.target.value)}
              placeholder="Destination"
              className="rounded-xl border border-[var(--line)] bg-white/70 px-3 py-2 text-sm outline-none focus:border-[var(--lagoon)]"
            />
            <button
              type="submit"
              disabled={createMut.isPending}
              className="rounded-full bg-[var(--lagoon)] px-4 py-2 text-sm font-semibold text-white sm:col-span-3 disabled:opacity-50"
            >
              {createMut.isPending ? 'Creating…' : 'Create connection'}
            </button>
          </form>
          {formError ? <p className="mt-2 text-sm text-red-600">{formError}</p> : null}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-6">
          <h3 className="text-base font-semibold text-[var(--sea-ink)]">Catalog</h3>
          {isLoading ? (
            <p className="mt-3 text-sm text-[var(--sea-ink-soft)]">Loading connections…</p>
          ) : error ? (
            <p className="mt-3 text-sm text-red-600">
              {error instanceof Error ? error.message : 'Failed to load connections'}
            </p>
          ) : connections.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--sea-ink-soft)]">
              No connections yet. Create one above or launch Airbyte from the OWeb App Store.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--line)]">
              {connections.map((connection) => (
                <li key={connection.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-[var(--sea-ink)]">{connection.name}</p>
                    <p className="text-sm text-[var(--sea-ink-soft)]">
                      {connection.source_name} → {connection.destination_name}
                    </p>
                  </div>
                  <span className="rounded-full border border-[var(--chip-line)] bg-[var(--chip-bg)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                    {connection.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  )
}
