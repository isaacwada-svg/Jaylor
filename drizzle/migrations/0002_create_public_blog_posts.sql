CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text,
  title text NOT NULL DEFAULT '',
  excerpt text NOT NULL DEFAULT '',
  body_markdown text NOT NULL DEFAULT '',
  category text,
  tags text[] NOT NULL DEFAULT '{}',
  cover_image_url text,
  meta_title text,
  meta_description text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT blog_posts_slug_format CHECK (slug IS NULL OR slug = '' OR slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CONSTRAINT blog_posts_published_fields CHECK (status <> 'published' OR (slug IS NOT NULL AND btrim(slug) <> '' AND published_at IS NOT NULL))
);

CREATE UNIQUE INDEX blog_posts_slug_lower_unique_idx ON public.blog_posts (lower(slug)) WHERE slug IS NOT NULL AND btrim(slug) <> '';
CREATE INDEX blog_posts_published_order_idx ON public.blog_posts (published_at DESC, id DESC) WHERE status = 'published' AND published_at IS NOT NULL;
CREATE INDEX blog_posts_editor_order_idx ON public.blog_posts (updated_at DESC, id DESC);

GRANT SELECT ON public.blog_posts TO anon, authenticated;
GRANT INSERT, UPDATE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_manage_blog_posts()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.platform_admins
    WHERE user_id = (SELECT auth.uid())
      AND role IN ('admin', 'super_admin')
  )
$$;
REVOKE ALL ON FUNCTION public.can_manage_blog_posts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_blog_posts() TO authenticated, service_role;

CREATE POLICY blog_posts_public_read_published
  ON public.blog_posts FOR SELECT TO anon
  USING (status = 'published' AND published_at IS NOT NULL AND published_at <= (SELECT now()));

CREATE POLICY blog_posts_authenticated_read
  ON public.blog_posts FOR SELECT TO authenticated
  USING (
    (status = 'published' AND published_at IS NOT NULL AND published_at <= (SELECT now()))
    OR (SELECT public.is_platform_admin())
  );

CREATE POLICY blog_posts_admin_create
  ON public.blog_posts FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.can_manage_blog_posts()));

CREATE POLICY blog_posts_admin_update
  ON public.blog_posts FOR UPDATE TO authenticated
  USING ((SELECT public.can_manage_blog_posts()))
  WITH CHECK ((SELECT public.can_manage_blog_posts()));