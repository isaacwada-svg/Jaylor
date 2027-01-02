import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  AdminShell,
  AdminPageTitle,
  isAdminTab,
  type AdminTab,
} from "@/components/jaylor/admin-shell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { rpcAdmin } from "@/components/jaylor/admin/shared";
import { AnalyticsTab } from "@/components/jaylor/admin/analytics-tab";
import { OverviewTab } from "@/components/jaylor/admin/overview-tab";
import { PlansTab } from "@/components/jaylor/admin/plans-tab";
import { AiUsageTab } from "@/components/jaylor/admin/ai-usage-tab";
import { MessagingTab } from "@/components/jaylor/admin/messaging-tab";
import { LeadsTab } from "@/components/jaylor/admin/leads-tab";
import { DirectoryTab } from "@/components/jaylor/admin/directory-tab";
import { AuditTab } from "@/components/jaylor/admin/audit-tab";
import { SecurityTab } from "@/components/jaylor/admin/security-tab";
import { SearchTab } from "@/components/jaylor/admin/search-tab";
import { HealthTab } from "@/components/jaylor/admin/health-tab";
import { BillingTab } from "@/components/jaylor/admin/billing-tab";
import { ErrorsTab } from "@/components/jaylor/admin/errors-tab";
import { TeamTab } from "@/components/jaylor/admin/team-tab";
import { ProspectsTab } from "@/components/jaylor/admin/prospects-tab";
import { GrowthTab } from "@/components/jaylor/admin/growth-tab";
import { BlogTab } from "@/components/jaylor/admin/blog-tab";
import type { TeamRole } from "@/components/jaylor/admin/team-tab";

export const Route = createFileRoute("/admin/")({
  staticData: { sitemap: false },
  ssr: false,
  head: () => ({ meta: [{ title: "Platform admin · Jaylor" }] }),
  validateSearch: (search: Record<string, unknown>): { tab?: AdminTab } =>
    isAdminTab(search["tab"]) ? { tab: search["tab"] } : {},
  component: Admin,
});

const TAB_TITLES: Record<AdminTab, string> = {
  overview: "Overview",
  search: "Stores and users",
  health: "Health",
  analytics: "Analytics",
  plans: "Plans",
  billing: "Billing",
  messaging: "Messaging",
  "ai-usage": "AI usage",
  leads: "Leads",
  prospects: "Prospects",
  growth: "Growth",
  blog: "Blog",
  directory: "Directory",
  audit: "Audit log",
  errors: "Errors",
  security: "Security",
  team: "Team",
};

function Admin() {
  const navigate = useNavigate();
  const { tab: tabParam } = Route.useSearch();
  const [authChecked, setAuthChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        navigate({ to: "/auth" });
        return;
      }
      setSignedIn(true);
      setAuthChecked(true);
    });
  }, [navigate]);

  const { data: isAdmin, isLoading: adminCheckLoading } = useQuery({
    queryKey: ["is-platform-admin"],
    enabled: signedIn,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("is_platform_admin");
      if (error) throw error;
      return data;
    },
  });

  const { data: myRole } = useQuery({
    queryKey: ["admin-my-role"],
    enabled: signedIn && !!isAdmin,
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_my_role", {});
      if (error) throw error;
      return data as string | null;
    },
  });
  const isSuperAdmin = myRole === "super_admin";
  const isReadOnly = myRole === "support";
  const canSeeProspects =
    isSuperAdmin ||
    myRole === "admin" ||
    myRole === "growth_admin" ||
    myRole === "sales_rep" ||
    myRole === "customer_success";
  const canSeeGrowth = isSuperAdmin || myRole === "admin" || myRole === "growth_admin";
  const canSeeBlog = isSuperAdmin || myRole === "admin";

  if (!authChecked || adminCheckLoading) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!isAdmin) {
    return (
      <main className="linen flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <h1 className="text-xl">You don&apos;t have access to this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This area is for Bethjay platform staff only.
        </p>
        <Button asChild className="mt-6" variant="outline">
          <Link to="/dashboard">Back to your workroom</Link>
        </Button>
      </main>
    );
  }

  const tab: AdminTab =
    (tabParam === "team" && !isSuperAdmin) ||
    (tabParam === "prospects" && !canSeeProspects) ||
    (tabParam === "growth" && !canSeeGrowth) ||
    (tabParam === "blog" && !canSeeBlog)
      ? "overview"
      : (tabParam ?? "overview");

  return (
    <AdminShell active={tab} isSuperAdmin={isSuperAdmin} myRole={myRole as TeamRole | null}>
      <div className="mx-auto w-full max-w-6xl">
        {tab !== "overview" && <AdminPageTitle>{TAB_TITLES[tab]}</AdminPageTitle>}
        <Tabs value={tab}>
          <TabsContent value="overview" className="mt-0">
            <OverviewTab />
          </TabsContent>
          <TabsContent value="search" className="mt-0">
            <SearchTab />
          </TabsContent>
          <TabsContent value="health" className="mt-0">
            <HealthTab />
          </TabsContent>
          <TabsContent value="analytics" className="mt-0">
            <AnalyticsTab />
          </TabsContent>
          <TabsContent value="plans" className="mt-0">
            <PlansTab readOnly={isReadOnly} />
          </TabsContent>
          <TabsContent value="billing" className="mt-0">
            <BillingTab />
          </TabsContent>
          <TabsContent value="messaging" className="mt-0">
            <MessagingTab />
          </TabsContent>

          <TabsContent value="ai-usage" className="mt-0">
            <AiUsageTab readOnly={isReadOnly} />
          </TabsContent>
          <TabsContent value="leads" className="mt-0">
            <LeadsTab />
          </TabsContent>
          {canSeeProspects && (
            <TabsContent value="prospects" className="mt-0">
              <ProspectsTab myRole={myRole as TeamRole | null} />
            </TabsContent>
          )}
          {canSeeGrowth && (
            <TabsContent value="growth" className="mt-0">
              <GrowthTab />
            </TabsContent>
          )}
          {canSeeBlog && (
            <TabsContent value="blog" className="mt-0">
              <BlogTab />
            </TabsContent>
          )}
          <TabsContent value="directory" className="mt-0">
            <DirectoryTab readOnly={isReadOnly} />
          </TabsContent>
          <TabsContent value="audit" className="mt-0">
            <AuditTab />
          </TabsContent>
          <TabsContent value="errors" className="mt-0">
            <ErrorsTab />
          </TabsContent>
          <TabsContent value="security" className="mt-0">
            <SecurityTab />
          </TabsContent>
          {isSuperAdmin && (
            <TabsContent value="team" className="mt-0">
              <TeamTab />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </AdminShell>
  );
}
