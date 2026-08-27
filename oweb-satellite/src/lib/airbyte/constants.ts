export const AIRBYTE_APP_ID = 'airbyte' as const

export const AIRBYTE_ACTIVATION_KIND = 'session' as const

export const AIRBYTE_DEFAULT_PUBLIC_URL = 'https://airbyte-oweb.vercel.app'

export function getOwebAppUrl(): string {
  const fromEnv =
    import.meta.env.VITE_OWEB_APP_URL ||
    (typeof process !== 'undefined' ? process.env.VITE_OWEB_APP_URL : undefined)
  return (fromEnv || 'https://oweb.one').replace(/\/$/, '')
}

export function getAirbytePublicUrl(): string {
  const fromEnv =
    import.meta.env.VITE_AIRBYTE_PUBLIC_URL ||
    (typeof process !== 'undefined' ? process.env.VITE_AIRBYTE_PUBLIC_URL : undefined)
  return (fromEnv || AIRBYTE_DEFAULT_PUBLIC_URL).replace(/\/$/, '')
}

export function owebLoginUrl(options?: { launch?: boolean }): string {
  const base = getOwebAppUrl()
  const url = new URL('/login', base)
  if (options?.launch) {
    url.searchParams.set('launch', AIRBYTE_APP_ID)
  }
  return url.toString()
}

export function owebOnboardingUrl(): string {
  const url = new URL('/onboarding', getOwebAppUrl())
  url.searchParams.set('launch', AIRBYTE_APP_ID)
  return url.toString()
}

export function isAuthRequired(): boolean {
  if (import.meta.env.DEV && !import.meta.env.VITE_AIRBYTE_REQUIRE_AUTH) {
    return false
  }
  const flag =
    import.meta.env.VITE_AIRBYTE_REQUIRE_AUTH ||
    (typeof process !== 'undefined' ? process.env.AIRBYTE_REQUIRE_AUTH : undefined)
  return flag === 'true' || flag === '1'
}
