-- Airbyte satellite — Phase 0 core schema (OWeb constellation)
-- Prefix: ab_* | App ID: airbyte | Tenancy: ao_orgs

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS ab_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  one_id TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ab_workspace_links (
  org_id UUID PRIMARY KEY REFERENCES ao_orgs(id) ON DELETE CASCADE,
  settings JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ab_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES ao_orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  source_name TEXT NOT NULL DEFAULT 'Source',
  destination_name TEXT NOT NULL DEFAULT 'Destination',
  status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'running', 'succeeded', 'failed', 'paused')),
  last_sync_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ab_connections_org ON ab_connections(org_id, created_at DESC);

ALTER TABLE ab_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ab_workspace_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE ab_connections ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION ab_is_workspace_agent(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM ao_org_members
    WHERE org_id = p_org_id AND user_id = auth.uid()::text AND left_at IS NULL
  );
$$;

CREATE POLICY ab_profiles_self ON ab_profiles
  FOR ALL USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY ab_workspace_links_agents ON ab_workspace_links
  FOR ALL USING (ab_is_workspace_agent(org_id));

CREATE POLICY ab_connections_agents ON ab_connections
  FOR ALL USING (ab_is_workspace_agent(org_id));
