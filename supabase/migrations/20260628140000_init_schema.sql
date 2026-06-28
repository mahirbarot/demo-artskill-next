-- Has Art Skill production schema
-- Run in Supabase SQL Editor or via: supabase db push

-- Projects (client submissions)
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  company_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  service_required TEXT NOT NULL,
  project_description TEXT NOT NULL,
  deadline DATE NOT NULL,
  budget TEXT NOT NULL DEFAULT '',
  uploaded_file TEXT NOT NULL DEFAULT '',
  storage_path TEXT NOT NULL DEFAULT '',
  file_url TEXT NOT NULL DEFAULT '',
  google_drive_link TEXT NOT NULL DEFAULT '',
  additional_notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Todo'
    CHECK (status IN ('Todo', 'Review', 'In Progress', 'Waiting Client', 'Completed', 'Delivered', 'Cancelled')),
  priority TEXT NOT NULL DEFAULT 'Medium'
    CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  submission_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT NOT NULL DEFAULT '',
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS projects_submission_date_idx ON public.projects (submission_date DESC);
CREATE INDEX IF NOT EXISTS projects_status_idx ON public.projects (status);

-- Singleton app settings row
CREATE TABLE IF NOT EXISTS public.app_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  spreadsheet_id TEXT NOT NULL DEFAULT '',
  business_name TEXT NOT NULL DEFAULT 'Has Art Skill Creative Agency',
  business_email TEXT NOT NULL DEFAULT 'contact@hasartskill.com',
  business_phone TEXT NOT NULL DEFAULT '+1 (555) 019-2831',
  business_address TEXT NOT NULL DEFAULT '128 Creative Parkway, Suite 400, San Francisco, CA 94103',
  business_hours TEXT NOT NULL DEFAULT 'Mon - Fri: 8:00 AM - 6:00 PM (EST)',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.app_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS projects_updated_at ON public.projects;
CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS app_settings_updated_at ON public.app_settings;
CREATE TRIGGER app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS: enabled, no public policies — all access via server service_role key
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Private storage bucket for client uploads (10 MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('project-files', 'project-files', false, 10485760)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760;
