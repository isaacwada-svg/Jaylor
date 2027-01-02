import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/jaylor/marketing-layout";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type BlogListItem = Pick<
  Database["public"]["Tables"]["blog_posts"]["Row"],
  "id" | "slug" | "title" | "excerpt" | "cover_image_url" | "category" | "published_at"
>;

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  loader: async (): Promise<BlogListItem[]> => {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, cover_image_url, category, published_at")
      .eq("status", "published")
      .not("slug", "is", null)
      .order("published_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
  head: () => ({
    meta: [
      { title: "Jaylor Blog: tips for tailors and fashion houses" },
      {
        name: "description",
        content:
          "Practical tips on running a tailoring or fashion business in Nigeria — orders, measurements, payments and growing with WhatsApp.",
      },
      { property: "og:title", content: "Jaylor Blog" },
      {
        property: "og:description",
        content: "Practical tips on running a tailoring or fashion business in Nigeria.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jaylor.com.ng/blog" }],
  }),
  component: BlogIndexPage,
});

function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function BlogIndexPage() {
  const posts = Route.useLoaderData();

  return (
    <MarketingLayout>
      <section className="mx-auto w-full max-w-5xl px-4 py-12 lg:px-8">
        <h1 className="font-heading text-3xl sm:text-4xl">Jaylor Blog</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Practical tips on running a tailoring or fashion business in Nigeria — orders,
          measurements, payments and growing with WhatsApp.
        </p>

        {posts.length === 0 ? (
          <p className="mt-10 text-muted-foreground">No posts yet — check back soon.</p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {posts.map((post) => (
              <Link key={post.id} to="/blog/$slug" params={{ slug: post.slug ?? "" }}>
                <Card className="h-full overflow-hidden rounded-2xl transition-colors hover:bg-accent/40">
                  {post.cover_image_url && (
                    <img
                      src={post.cover_image_url}
                      alt=""
                      className="h-40 w-full object-cover"
                      loading="lazy"
                    />
                  )}
                  <CardContent className="p-5">
                    {post.category && (
                      <p className="text-xs uppercase tracking-[0.12em] text-gold">
                        {post.category}
                      </p>
                    )}
                    <h2 className="mt-2 text-lg font-medium leading-snug">{post.title}</h2>
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                    {formatDate(post.published_at) && (
                      <p className="mt-3 text-xs text-muted-foreground">
                        {formatDate(post.published_at)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </MarketingLayout>
  );
}
