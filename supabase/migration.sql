-- ============================================================
-- Deep Majumdar Portfolio — Supabase Database Migration
-- Run this SQL in Supabase SQL Editor (Dashboard -> SQL Editor)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES TABLE (personal info & hero content)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  title TEXT DEFAULT '',
  tagline TEXT DEFAULT '',
  intro TEXT DEFAULT '',
  career_objective TEXT DEFAULT '',
  about_me TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  location TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  github_username TEXT DEFAULT '',
  linkedin_username TEXT DEFAULT '',
  twitter_url TEXT DEFAULT '',
  website_url TEXT DEFAULT '',
  other_socials JSONB DEFAULT '[]',
  resume_url TEXT DEFAULT '',
  interests TEXT[] DEFAULT '{}',
  hero_content JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================================
-- 2. PROJECTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  slug TEXT NOT NULL CHECK (char_length(trim(slug)) > 0),
  short_description TEXT DEFAULT '',
  detailed_description TEXT DEFAULT '',
  problem_statement TEXT DEFAULT '',
  solution TEXT DEFAULT '',
  key_features TEXT[] DEFAULT '{}',
  technologies TEXT[] DEFAULT '{}',
  category TEXT[] DEFAULT '{}',
  start_date DATE,
  completion_date DATE,
  year INT,
  github_url TEXT DEFAULT '',
  demo_url TEXT DEFAULT '',
  report_url TEXT DEFAULT '',
  screenshots TEXT[] DEFAULT '{}',
  thumbnail_url TEXT DEFAULT '',
  featured BOOLEAN DEFAULT FALSE,
  published BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_published ON projects(published);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_projects_order ON projects(display_order);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);

-- ============================================================
-- 3. CERTIFICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  provider TEXT DEFAULT '',
  credential_id TEXT DEFAULT '',
  credential_url TEXT DEFAULT '',
  issue_date DATE,
  expiry_date DATE,
  year TEXT DEFAULT '',
  pdf_url TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  published BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certifications_user ON certifications(user_id);
CREATE INDEX IF NOT EXISTS idx_certifications_published ON certifications(published);
CREATE INDEX IF NOT EXISTS idx_certifications_order ON certifications(display_order);

-- ============================================================
-- 4. EXPERIENCE TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS experience (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company TEXT NOT NULL CHECK (char_length(trim(company)) > 0),
  position TEXT DEFAULT '',
  employment_type TEXT DEFAULT 'full-time' CHECK (employment_type IN ('full-time', 'internship', 'freelance', 'job-simulation', 'volunteer')),
  project TEXT DEFAULT '',
  location TEXT DEFAULT '',
  start_date DATE,
  end_date DATE,
  currently_working BOOLEAN DEFAULT FALSE,
  year TEXT DEFAULT '',
  description TEXT DEFAULT '',
  responsibilities TEXT[] DEFAULT '{}',
  technologies TEXT[] DEFAULT '{}',
  company_logo_url TEXT DEFAULT '',
  certificate_url TEXT DEFAULT '',
  supporting_docs TEXT[] DEFAULT '{}',
  published BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_experience_user ON experience(user_id);
CREATE INDEX IF NOT EXISTS idx_experience_published ON experience(published);
CREATE INDEX IF NOT EXISTS idx_experience_order ON experience(display_order);

-- ============================================================
-- 5. EDUCATION TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS education (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  institution TEXT NOT NULL CHECK (char_length(trim(institution)) > 0),
  degree TEXT DEFAULT '',
  specialization TEXT DEFAULT '',
  education_type TEXT DEFAULT 'university' CHECK (education_type IN ('university', 'college', 'school', 'course')),
  location TEXT DEFAULT '',
  start_date DATE,
  end_date DATE,
  period TEXT DEFAULT '',
  score TEXT DEFAULT '',
  description TEXT DEFAULT '',
  supporting_docs TEXT[] DEFAULT '{}',
  published BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_education_user ON education(user_id);
CREATE INDEX IF NOT EXISTS idx_education_published ON education(published);
CREATE INDEX IF NOT EXISTS idx_education_order ON education(display_order);

-- ============================================================
-- 6. SKILL CATEGORIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS skill_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_categories_user ON skill_categories(user_id);
CREATE INDEX IF NOT EXISTS idx_skill_categories_order ON skill_categories(display_order);

-- ============================================================
-- 7. SKILLS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES skill_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  proficiency INT DEFAULT 0 CHECK (proficiency >= 0 AND proficiency <= 100),
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skills_user ON skills(user_id);
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category_id);
CREATE INDEX IF NOT EXISTS idx_skills_order ON skills(display_order);

-- ============================================================
-- 8. ACHIEVEMENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  achievement_type TEXT DEFAULT 'award' CHECK (achievement_type IN ('hackathon', 'competition', 'award', 'ranking', 'recognition', 'other')),
  organization TEXT DEFAULT '',
  date DATE,
  year TEXT DEFAULT '',
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  link TEXT DEFAULT '',
  supporting_docs TEXT[] DEFAULT '{}',
  published BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_achievements_user ON achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_published ON achievements(published);
CREATE INDEX IF NOT EXISTS idx_achievements_order ON achievements(display_order);

-- ============================================================
-- 9. RESEARCH TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS research (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  authors TEXT DEFAULT '',
  abstract TEXT DEFAULT '',
  venue TEXT DEFAULT '',
  research_type TEXT DEFAULT 'paper' CHECK (research_type IN ('paper', 'publication', 'project', 'ongoing', 'draft')),
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'planned', 'ongoing', 'submitted', 'published')),
  publication_date DATE,
  paper_url TEXT DEFAULT '',
  external_links JSONB DEFAULT '[]',
  published BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_research_user ON research(user_id);
CREATE INDEX IF NOT EXISTS idx_research_published ON research(published);
CREATE INDEX IF NOT EXISTS idx_research_order ON research(display_order);

-- ============================================================
-- 10. BLOG POSTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  slug TEXT NOT NULL UNIQUE CHECK (char_length(trim(slug)) > 0),
  content TEXT DEFAULT '',
  excerpt TEXT DEFAULT '',
  cover_image_url TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  category TEXT DEFAULT '',
  read_time TEXT DEFAULT '',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
  published_at TIMESTAMPTZ,
  scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_user ON blog_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at DESC);

-- ============================================================
-- 11. PORTFOLIO SETTINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS portfolio_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sections JSONB DEFAULT '[]',
  chatbot_responses JSONB DEFAULT '[]',
  site_title TEXT DEFAULT '',
  site_description TEXT DEFAULT '',
  og_image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================================
-- 12. CONTACT SUBMISSIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  subject TEXT DEFAULT '' CHECK (char_length(subject) <= 200),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 5000),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_created ON contact_submissions(created_at DESC);

-- ============================================================
-- 13. ANALYTICS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page TEXT DEFAULT '/' CHECK (char_length(page) <= 255),
  referrer TEXT DEFAULT '' CHECK (char_length(referrer) <= 500),
  user_agent TEXT DEFAULT '' CHECK (char_length(user_agent) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_page ON analytics(page);

-- ============================================================
-- PUBLIC VISITOR COUNT RPC (exposes only aggregate count, never rows)
-- ============================================================
CREATE OR REPLACE FUNCTION get_visitor_count()
RETURNS BIGINT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*) FROM analytics;
$$;

REVOKE ALL ON FUNCTION get_visitor_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_visitor_count() TO anon, authenticated;

-- ============================================================
-- AUTO-UPDATE updated_at TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles',
    'projects',
    'certifications',
    'experience',
    'education',
    'skill_categories',
    'skills',
    'achievements',
    'research',
    'blog_posts',
    'portfolio_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON %I', t);
    EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()', t);
  END LOOP;
END;
$$;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE research ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Drop existing policies safely so migration is idempotent
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'profiles', 'projects', 'certifications', 'experience',
        'education', 'skill_categories', 'skills', 'achievements',
        'research', 'blog_posts', 'portfolio_settings',
        'contact_submissions', 'analytics'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END;
$$;

-- PUBLIC READ POLICIES (Published content only)
CREATE POLICY "Public can read profiles"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Public can read published projects"
  ON projects FOR SELECT USING (published = true);

CREATE POLICY "Public can read published certifications"
  ON certifications FOR SELECT USING (published = true);

CREATE POLICY "Public can read published experience"
  ON experience FOR SELECT USING (published = true);

CREATE POLICY "Public can read published education"
  ON education FOR SELECT USING (published = true);

CREATE POLICY "Public can read skill categories"
  ON skill_categories FOR SELECT USING (true);

CREATE POLICY "Public can read skills"
  ON skills FOR SELECT USING (true);

CREATE POLICY "Public can read published achievements"
  ON achievements FOR SELECT USING (published = true);

CREATE POLICY "Public can read published research"
  ON research FOR SELECT USING (published = true);

CREATE POLICY "Public can read published blog posts"
  ON blog_posts FOR SELECT
  USING (
    status = 'published'
    OR (status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= NOW())
  );

CREATE POLICY "Public can read portfolio settings"
  ON portfolio_settings FOR SELECT USING (true);

-- PUBLIC INSERT ONLY FOR CONTACT & ANALYTICS
CREATE POLICY "Anyone can submit contact form"
  ON contact_submissions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can log analytics"
  ON analytics FOR INSERT
  WITH CHECK (true);

-- ADMIN FULL MANAGEMENT POLICIES (Authenticated owner only)
CREATE POLICY "Owner can manage profiles"
  ON profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage projects"
  ON projects FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage certifications"
  ON certifications FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage experience"
  ON experience FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage education"
  ON education FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage skill categories"
  ON skill_categories FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage skills"
  ON skills FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage achievements"
  ON achievements FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage research"
  ON research FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage blog posts"
  ON blog_posts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can manage portfolio settings"
  ON portfolio_settings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Single-admin authentication enforced via Supabase Auth (signups disabled)
CREATE POLICY "Admin can read contact submissions"
  ON contact_submissions FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can update contact submissions"
  ON contact_submissions FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can delete contact submissions"
  ON contact_submissions FOR DELETE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can read analytics"
  ON analytics FOR SELECT
  USING (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE BUCKET & POLICIES
-- ============================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio',
  'portfolio',
  true,
  15728640, -- 15 MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can read portfolio files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload portfolio files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update portfolio files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete portfolio files" ON storage.objects;

CREATE POLICY "Public can read portfolio files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio');

CREATE POLICY "Authenticated users can upload portfolio files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'portfolio' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update portfolio files"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'portfolio' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete portfolio files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'portfolio' AND auth.role() = 'authenticated');
