import { supabase } from '@/integrations/supabase/client'
import type { Database } from '@/integrations/supabase/types'

export type AirbyteConnection = Database['public']['Tables']['ab_connections']['Row']

export async function listConnections(orgId: string): Promise<AirbyteConnection[]> {
  const { data, error } = await supabase
    .from('ab_connections')
    .select('*')
    .eq('org_id', orgId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createConnection(params: {
  orgId: string
  name: string
  sourceName: string
  destinationName: string
  createdBy?: string | null
}): Promise<AirbyteConnection> {
  const { data, error } = await supabase
    .from('ab_connections')
    .insert({
      org_id: params.orgId,
      name: params.name.trim(),
      source_name: params.sourceName.trim() || 'Source',
      destination_name: params.destinationName.trim() || 'Destination',
      status: 'idle',
      created_by: params.createdBy ?? null,
    })
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return data
}
