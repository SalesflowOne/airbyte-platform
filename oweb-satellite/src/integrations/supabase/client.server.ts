import { createClient } from '@supabase/supabase-js'

import type { Database } from './types'

function getServerConfig() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for server client')
  }

  return { url, serviceKey }
}

let _admin: ReturnType<typeof createClient<Database>> | undefined

export function getSupabaseAdmin() {
  if (!_admin) {
    const { url, serviceKey } = getServerConfig()
    _admin = createClient<Database>(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return _admin
}

export const supabaseAdmin = new Proxy({} as ReturnType<typeof getSupabaseAdmin>, {
  get(_, prop, receiver) {
    return Reflect.get(getSupabaseAdmin(), prop, receiver)
  },
})
