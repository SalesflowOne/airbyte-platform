import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'

import { ContinueWithOweb } from '@/components/continue-with-oweb'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/lib/auth/auth-context'
import { ensureAirbyteProfile } from '@/lib/airbyte/ensure-profile'
import { owebOnboardingUrl } from '@/lib/airbyte/constants'
import { ensureWorkspaceLink } from '@/lib/airbyte/workspace-link'
import { fetchMyWorkspaces } from '@/lib/workspace/workspace-queries'
import {
  persistWorkspaceId,
  readStoredWorkspaceId,
} from '@/lib/workspace/workspace-storage'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    const { redirectIfAuthenticated } = await import('@/lib/auth/route-guards')
    await redirectIfAuthenticated('/dashboard')
  },
  head: () => ({
    meta: [
      { title: 'Sign in — Airbyte' },
      {
        name: 'description',
        content: 'Sign in to Airbyte with OneID to manage workspace data pipelines.',
      },
    ],
  }),
  component: LoginPage,
})

async function ensureWorkspaceAfterLogin(userId: string): Promise<string | null> {
  const existing = readStoredWorkspaceId()
  if (existing) return existing
  const workspaces = await fetchMyWorkspaces(userId)
  if (workspaces.length > 0) {
    const id = workspaces[0]!.id
    persistWorkspaceId(id)
    return id
  }
  return null
}

function LoginPage() {
  const auth = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return

    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setBusy(true)
    setError(null)
    setMessage(null)

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmed,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
        if (signUpError) throw signUpError
        if (data.session?.user) {
          await ensureAirbyteProfile(data.session.user)
          const workspaceId = await ensureWorkspaceAfterLogin(data.session.user.id)
          if (!workspaceId) {
            window.location.assign(owebOnboardingUrl())
            return
          }
          auth.setWorkspaceId(workspaceId)
          await ensureWorkspaceLink(workspaceId)
          window.location.assign('/dashboard')
          return
        }
        setMessage('Check your email to confirm your account.')
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmed,
          password,
        })
        if (signInError) throw signInError
        if (data.session?.user) {
          await ensureAirbyteProfile(data.session.user)
          const workspaceId = await ensureWorkspaceAfterLogin(data.session.user.id)
          if (!workspaceId) {
            window.location.assign(owebOnboardingUrl())
            return
          }
          auth.setWorkspaceId(workspaceId)
          await ensureWorkspaceLink(workspaceId)
        }
        window.location.assign('/dashboard')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-[var(--bg-base)] lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-[var(--lagoon-deep)] p-12 text-white lg:flex">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest opacity-80">OWeb Satellite</p>
          <h1 className="display-title mt-4 text-4xl font-bold">Airbyte</h1>
          <p className="mt-4 max-w-md text-lg opacity-90">
            Move data from sources to destinations with shared OneID, workspace billing, and OWeb SSO.
          </p>
        </div>
        <ul className="space-y-3 text-sm opacity-90">
          <li>Unified identity across OWeb apps</li>
          <li>Workspace-scoped pipeline connections</li>
          <li>Launch from the OWeb App Store</li>
        </ul>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-[var(--sea-ink)]">
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </h2>
          <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
            Use your OWeb OneID or email credentials.
          </p>

          <div className="mt-6">
            <ContinueWithOweb />
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--line)]" />
            <span className="text-xs text-[var(--sea-ink-soft)]">or</span>
            <div className="h-px flex-1 bg-[var(--line)]" />
          </div>

          <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-[var(--sea-ink)]">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-white/70 px-4 py-2 text-sm text-[var(--sea-ink)] outline-none focus:border-[var(--lagoon)]"
                autoComplete="email"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm font-medium text-[var(--sea-ink)]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-white/70 px-4 py-2 text-sm text-[var(--sea-ink)] outline-none focus:border-[var(--lagoon)]"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
            </div>

            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            {message ? <p className="text-sm text-[var(--lagoon-deep)]">{message}</p> : null}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[var(--lagoon)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--lagoon-deep)] disabled:opacity-50"
            >
              {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-[var(--sea-ink-soft)]">
            {mode === 'signin' ? (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="font-medium text-[var(--lagoon-deep)] underline-offset-4 hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="font-medium text-[var(--lagoon-deep)] underline-offset-4 hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </section>
    </main>
  )
}
