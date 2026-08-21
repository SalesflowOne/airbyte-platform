export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      ab_profiles: {
        Row: {
          id: string
          one_id: string | null
          display_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['ab_profiles']['Row']> & { id: string }
        Update: Partial<Database['public']['Tables']['ab_profiles']['Row']>
      }
      ab_workspace_links: {
        Row: { org_id: string; settings: Json; created_at: string }
        Insert: { org_id: string; settings?: Json }
        Update: Partial<Database['public']['Tables']['ab_workspace_links']['Row']>
      }
      ab_connections: {
        Row: {
          id: string
          org_id: string
          name: string
          source_name: string
          destination_name: string
          status: string
          last_sync_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          org_id: string
          name: string
          source_name?: string
          destination_name?: string
          status?: string
          created_by?: string | null
        }
        Update: Partial<Database['public']['Tables']['ab_connections']['Row']>
      }
      ao_ecosystem_launch_tokens: {
        Row: {
          id: string
          app_id: string
          org_id: string
          user_id: string
          access_token: string
          refresh_token: string | null
          expires_at: string
          consumed_at: string | null
          token_hash: string
        }
        Update: { consumed_at?: string | null }
      }
      ao_orgs: { Row: { id: string; name: string; slug: string } }
      ao_org_members: {
        Row: { org_id: string; user_id: string; role: string; left_at: string | null }
      }
      one_id_profiles: { Row: { user_id: string; one_id: string } }
    }
    Functions: {
      ao_upsert_app_activation: {
        Args: { p_app_id: string; p_user_id: string; p_activation_kind: string }
        Returns: undefined
      }
    }
  }
}
