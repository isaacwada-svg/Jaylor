import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { getErrorMessage } from "@/lib/utils";
import { renderMarkdown } from "@/lib/blog-markdown";

type BlogPost = Database["public"]["Tables"]["blog_posts"]["Row"];

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function statusBadge(status: string) {
  if (status === "published") return <Badge>Published</Badge>;
  if (status === "archived") return <Badge variant="outline">Archived</Badge>;
  return <Badge variant="secondary">Draft</Badge>;
}

type EditableFields = {
  title: string;
  slug: string;
  excerpt: string;
  body_markdown: string;
  category: string;
  tags: string;
  cover_image_url: string;
  meta_title: string;
  meta_description: string;
};

const EMPTY_FIELDS: EditableFields = {
  title: "",
  slug: "",
  excerpt: "",
  body_markdown: "",
  category: "",
  tags: "",
  cover_image_url: "",
  meta_title: "",
  meta_description: "",
};

function fieldsFromPost(post: BlogPost): EditableFields {
  return {
    title: post.title ?? "",
    slug: post.slug ?? "",
    excerpt: post.excerpt ?? "",
    body_markdown: post.body_markdown ?? "",
    category: post.category ?? "",
    tags: (post.tags ?? []).join(", "),
    cover_image_url: post.cover_image_url ?? "",
    meta_title: post.meta_title ?? "",
    meta_description: post.meta_description ?? "",
  };
}

export function BlogTab() {
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | "new" | null>(null);

  const { data: posts, isLoading } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const editing = openId === "new" ? null : (posts?.find((p) => p.id === openId) ?? null);
  const sheetOpen = openId !== null;

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Write and publish posts yourself -- there's no separate review step.
        </p>
        <Button size="sm" onClick={() => setOpenId("new")}>
          New post
        </Button>
      </div>

      {(posts ?? []).length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No posts yet.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(posts ?? []).map((post) => (
                <TableRow
                  key={post.id}
                  className="cursor-pointer"
                  onClick={() => setOpenId(post.id)}
                >
                  <TableCell className="font-medium">{post.title || "Untitled"}</TableCell>
                  <TableCell>{statusBadge(post.status)}</TableCell>
                  <TableCell className="text-muted-foreground">{post.category || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(post.updated_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {post.status === "published" && post.slug && (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline"
                      >
                        View
                      </a>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <PostEditorSheet
        open={sheetOpen}
        post={editing}
        onClose={() => setOpenId(null)}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] })}
      />
    </div>
  );
}

function PostEditorSheet({
  open,
  post,
  onClose,
  onSaved,
}: {
  open: boolean;
  post: BlogPost | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [fields, setFields] = useState<EditableFields>(EMPTY_FIELDS);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadKey = post?.id ?? (open ? "new" : null);
  if (loadKey !== loadedFor) {
    setFields(post ? fieldsFromPost(post) : EMPTY_FIELDS);
    setSlugTouched(false);
    setShowPreview(false);
    setLoadedFor(loadKey);
  }

  function set<K extends keyof EditableFields>(key: K, value: EditableFields[K]) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  const slugValid = fields.slug === "" || SLUG_RE.test(fields.slug);

  function buildPayload(nextStatus: "draft" | "published" | "archived") {
    const tags = fields.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    return {
      title: fields.title.trim(),
      slug: fields.slug.trim() || null,
      excerpt: fields.excerpt.trim(),
      body_markdown: fields.body_markdown,
      category: fields.category.trim() || null,
      tags,
      cover_image_url: fields.cover_image_url.trim() || null,
      meta_title: fields.meta_title.trim() || null,
      meta_description: fields.meta_description.trim() || null,
      status: nextStatus,
    };
  }

  async function write(payload: ReturnType<typeof buildPayload>, successMessage: string) {
    if (!fields.title.trim()) {
      toast.error("Give this post a title first");
      return;
    }
    setSaving(true);
    try {
      if (post) {
        const { error } = await supabase.from("blog_posts").update(payload).eq("id", post.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("blog_posts").insert(payload);
        if (error) throw error;
      }
      toast.success(successMessage);
      onSaved();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save this post"));
    } finally {
      setSaving(false);
    }
  }

  async function saveWithoutChangingStatus() {
    const payload = buildPayload((post?.status as "draft" | "published" | "archived") ?? "draft");
    await write(payload, post ? "Saved" : "Saved as draft");
  }

  async function publish() {
    let slug = fields.slug.trim();
    if (!slug) {
      slug = slugify(fields.title);
      set("slug", slug);
    }
    if (!SLUG_RE.test(slug)) {
      toast.error("Fix the slug before publishing -- lowercase letters, numbers, and hyphens only");
      return;
    }
    const payload = {
      ...buildPayload("published"),
      slug,
      published_at: post?.published_at ?? new Date().toISOString(),
    };
    await write(payload, "Published");
  }

  async function archive() {
    if (!post) return;
    await write({ ...buildPayload("archived") }, "Archived");
  }

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{post ? post.title || "Untitled post" : "New post"}</SheetTitle>
          <SheetDescription>
            {post
              ? `Last updated ${new Date(post.updated_at).toLocaleString()}`
              : "Drafts are only visible to admins until published."}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-3">
          {post && <div>{statusBadge(post.status)}</div>}

          <div className="space-y-1">
            <Label>Title</Label>
            <Input
              value={fields.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!slugTouched && !post) set("slug", slugify(e.target.value));
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label>Slug</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-1 py-0 text-xs"
                onClick={() => {
                  set("slug", slugify(fields.title));
                  setSlugTouched(true);
                }}
              >
                Regenerate from title
              </Button>
            </div>
            <Input
              value={fields.slug}
              onChange={(e) => {
                set("slug", e.target.value);
                setSlugTouched(true);
              }}
              aria-invalid={!slugValid}
              className={!slugValid ? "border-destructive" : undefined}
            />
            {!slugValid && (
              <p className="text-xs text-destructive">
                Lowercase letters, numbers, and hyphens only (e.g. my-post-title).
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label>Excerpt</Label>
            <Textarea
              value={fields.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label>Body</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-1 py-0 text-xs"
                onClick={() => setShowPreview((v) => !v)}
              >
                {showPreview ? "Hide preview" : "Show preview"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Supports: ## heading, **bold**, *italic*, `code`, [link](url), - list item, and fenced
              ``` code blocks.
            </p>
            <Textarea
              value={fields.body_markdown}
              onChange={(e) => set("body_markdown", e.target.value)}
              rows={12}
              className="font-mono text-sm"
            />
            {showPreview && (
              <div className="prose prose-sm max-w-none rounded-lg border border-border p-3 dark:prose-invert">
                {renderMarkdown(fields.body_markdown)}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Category</Label>
              <Input value={fields.category} onChange={(e) => set("category", e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Tags (comma-separated)</Label>
              <Input value={fields.tags} onChange={(e) => set("tags", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Cover image URL</Label>
            <Input
              value={fields.cover_image_url}
              onChange={(e) => set("cover_image_url", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>Meta title (SEO override, optional)</Label>
            <Input
              value={fields.meta_title}
              onChange={(e) => set("meta_title", e.target.value)}
              placeholder={fields.title || "Falls back to the post title"}
            />
          </div>
          <div className="space-y-1">
            <Label>Meta description (SEO override, optional)</Label>
            <Textarea
              value={fields.meta_description}
              onChange={(e) => set("meta_description", e.target.value)}
              rows={2}
              placeholder={fields.excerpt || "Falls back to the excerpt"}
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="outline" onClick={saveWithoutChangingStatus} disabled={saving}>
              {post && post.status !== "draft" ? "Save changes" : "Save as draft"}
            </Button>
            {post?.status !== "published" && (
              <Button onClick={publish} disabled={saving}>
                Publish
              </Button>
            )}
            {post?.status === "published" && (
              <Button variant="outline" onClick={archive} disabled={saving}>
                Archive (unpublish)
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
