import { supabase } from '@/integrations/supabase/client'
import { fetchOneIdHandle, oneIdFromUserMetadata } from '@/lib/oneid'
import type { User } from '@supabase/supabase-js'

export async function ensureAirbyteProfile(user: User): Promise<void> {
  const oneId = oneIdFromUserMetadata(user) ?? (await fetchOneIdHandle(user.id))
  const displayName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name) ||
    user.email?.split('@')[0] ||
    'Operator'

  const { error } = await supabase.from('ab_profiles').upsert(
    {
      id: user.id,
      one_id: oneId,
      display_name: displayName,
      avatar_url: typeof user.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  )

  if (error) throw new Error(error.message)
}
