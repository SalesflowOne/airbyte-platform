import { supabase } from '@/integrations/supabase/client'
import { AIRBYTE_ACTIVATION_KIND, AIRBYTE_APP_ID } from '@/lib/airbyte/constants'

/** Record Airbyte app activation for OneID telemetry (Layer 3). */
export async function activateAirbyteApp(userId: string): Promise<void> {
  const { error } = await supabase.rpc('ao_upsert_app_activation', {
    p_app_id: AIRBYTE_APP_ID,
    p_user_id: userId,
    p_activation_kind: AIRBYTE_ACTIVATION_KIND,
  })
  if (error) {
    console.warn('[airbyte] app activation failed', error.message)
  }
}
