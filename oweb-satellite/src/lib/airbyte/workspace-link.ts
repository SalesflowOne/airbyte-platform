import { supabase } from '@/integrations/supabase/client'

export async function ensureWorkspaceLink(orgId: string): Promise<void> {
  const { error } = await supabase.from('ab_workspace_links').upsert(
    { org_id: orgId },
    { onConflict: 'org_id' },
  )

  if (error) throw new Error(error.message)
}
