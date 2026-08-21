import { supabase } from '@/integrations/supabase/client'

export type WorkspaceSummary = {
  id: string
  name: string
  slug: string
}

export async function fetchMyWorkspaces(userId: string): Promise<WorkspaceSummary[]> {
  const { data: memberships, error: memberErr } = await supabase
    .from('ao_org_members')
    .select('org_id')
    .eq('user_id', userId)
    .is('left_at', null)

  if (memberErr) {
    console.warn('[airbyte] workspace memberships failed', memberErr.message)
    return []
  }

  const orgIds = (memberships ?? [])
    .map((m) => m.org_id)
    .filter((id): id is string => Boolean(id))

  if (!orgIds.length) return []

  const { data: orgs, error: orgErr } = await supabase
    .from('ao_orgs')
    .select('id, name, slug')
    .in('id', orgIds)
    .order('name')

  if (orgErr) {
    console.warn('[airbyte] workspace orgs failed', orgErr.message)
    return []
  }

  return (orgs ?? []).map((o) => ({
    id: o.id,
    name: o.name,
    slug: o.slug,
  }))
}
