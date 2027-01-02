import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/jaylor/marketing-layout";
import { StitchDivider } from "@/components/jaylor/stitch-divider";
import { renderMarkdown } from "@/lib/blog-markdown";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type BlogPost = Database["public"]["Tables"]["blog_posts"]["Row"];

export const Route = createFileRoute("/blog/$slug")({
  // Dynamic routes are always excluded from sitemapStaticPaths (see src/lib/sitemap.ts);
  // published posts are added explicitly as known paths in sitemap.xml.ts instead.
  staticData: { sitemap: false },
  loader: async ({ params }): Promise<BlogPost> => {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", params.slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [] };
    const title = loaderData.meta_title || `${loaderData.title}: Jaylor`;
    const description = loaderData.meta_description || loaderData.excerpt;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        ...(loaderData.cover_image_url
          ? [{ property: "og:image", content: loaderData.cover_image_url }]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `https://jaylor.com.ng/blog/${loaderData.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: loaderData.title,
            description: loaderData.excerpt,
            datePublished: loaderData.published_at,
            dateModified: loaderData.updated_at,
            ...(loaderData.cover_image_url ? { image: loaderData.cover_image_url } : {}),
            author: { "@type": "Organization", name: "Bethjay Global Enterprise Limited" },
          }),
        },
      ],
    };
  },
  component: BlogPostPage,
});

function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function BlogPostPage() {
  const post = Route.useLoaderData();

  return (
    <MarketingLayout>
      <article className="mx-auto w-full max-w-3xl px-4 py-14 lg:px-8 lg:py-20">
        {post.category && (
          <p className="text-xs uppercase tracking-[0.18em] text-gold">{post.category}</p>
        )}
        <h1 className="mt-3 text-3xl leading-tight lg:text-4xl">{post.title}</h1>
        {formatDate(post.published_at) && (
          <p className="mt-3 text-sm text-muted-foreground">{formatDate(post.published_at)}</p>
        )}

        {post.cover_image_url && (
          <img
            src={post.cover_image_url}
            alt=""
            className="mt-8 aspect-video w-full rounded-2xl object-cover"
          />
        )}

        <StitchDivider className="my-8" />

        <div className="space-y-4 text-base leading-relaxed text-foreground [&_a]:text-gold [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-card [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-medium [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-medium [&_li]:ml-5 [&_ol]:list-decimal [&_ol]:space-y-1 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-card [&_pre]:p-4 [&_pre]:text-sm [&_ul]:list-disc [&_ul]:space-y-1">
          {renderMarkdown(post.body_markdown)}
        </div>

        <StitchDivider className="my-12" />

        <Link to="/blog" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to the blog
        </Link>
      </article>
    </MarketingLayout>
  );
}
