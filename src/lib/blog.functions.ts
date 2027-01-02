import { createServerFn } from "@tanstack/react-start";

export type PublishedBlogPostSummary = { slug: string; published_at: string };

export const getPublishedBlogSlugs = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublishedBlogPostSummary[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("blog_posts")
      .select("slug, published_at")
      .eq("status", "published")
      .not("slug", "is", null)
      .not("published_at", "is", null)
      .order("published_at", { ascending: false });
    if (error) throw new Error("Could not load blog posts");
    return (data ?? []) as PublishedBlogPostSummary[];
  },
);
