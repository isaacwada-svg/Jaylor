import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getErrorMessage } from "@/lib/utils";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

export type TeamRole =
  | "super_admin"
  | "admin"
  | "support"
  | "growth_admin"
  | "sales_rep"
  | "customer_success"
  | "partnership_manager"
  | "academy_admin";

type AssignableRole = Exclude<TeamRole, "super_admin">;

/** Display labels only -- the stored role values are unchanged so existing
 *  rows (and every RLS policy/RPC check keyed on them) keep working. */
const ROLE_LABELS: Record<AssignableRole, string> = {
  admin: "Platform Admin",
  support: "Support Representative (read-only)",
  growth_admin: "Growth Admin",
  sales_rep: "Sales Representative",
  customer_success: "Customer Success Representative",
  partnership_manager: "Partnership Manager",
  academy_admin: "Academy Administrator",
};

const ASSIGNABLE_ROLES = Object.keys(ROLE_LABELS) as AssignableRole[];

type TeamMember = {
  user_id: string;
  email: string | null;
  full_name: string | null;
  role: TeamRole;
  label: string | null;
  created_at: string;
  is_you: boolean;
};

export function TeamTab() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableRole>("admin");
  const [busy, setBusy] = useState(false);

  const { data: members, isLoading } = useQuery({
    queryKey: ["admin-team"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_list_team", {});
      if (error) throw error;
      return data as unknown as TeamMember[];
    },
  });

  async function addMember() {
    if (!email.trim()) {
      toast.error("Enter an email address");
      return;
    }
    setBusy(true);
    try {
      const { error } = await rpcAdmin("admin_add_team_member", {
        p_email: email.trim(),
        p_role: role,
      });
      if (error) throw error;
      toast.success("Added to the team");
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["admin-team"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not add this person"));
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(member: TeamMember, nextRole: AssignableRole) {
    try {
      const { error } = await rpcAdmin("admin_update_team_role", {
        p_user_id: member.user_id,
        p_role: nextRole,
      });
      if (error) throw error;
      toast.success("Role updated");
      queryClient.invalidateQueries({ queryKey: ["admin-team"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update this role"));
    }
  }

  async function removeMember(member: TeamMember) {
    if (!window.confirm(`Remove ${member.email ?? "this person"} from the platform team?`)) return;
    try {
      const { error } = await rpcAdmin("admin_remove_team_member", { p_user_id: member.user_id });
      if (error) throw error;
      toast.success("Removed from the team");
      queryClient.invalidateQueries({ queryKey: ["admin-team"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not remove this person"));
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl">Platform team</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Who can access this dashboard, and what they can do. A super admin&apos;s own access can
          only be changed by that person — nobody else, including another super admin, can demote or
          remove them.
        </p>
      </div>

      <div className="space-y-2">
        {(members ?? []).map((member) => (
          <div
            key={member.user_id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">
                {member.full_name || member.email || member.user_id}
                {member.is_you && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
              </p>
              <p className="truncate text-xs text-muted-foreground">{member.email}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {member.role === "super_admin" ? (
                <Badge>Super admin</Badge>
              ) : (
                <Select
                  value={member.role}
                  onValueChange={(value) => changeRole(member, value as AssignableRole)}
                >
                  <SelectTrigger className="h-8 w-52">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ASSIGNABLE_ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {(member.role !== "super_admin" || member.is_you) && (
                <Button size="sm" variant="outline" onClick={() => removeMember(member)}>
                  Remove
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border p-4">
        <p className="font-medium">Add someone</p>
        <p className="mt-1 text-xs text-muted-foreground">
          They need a Jaylor account already, under the email they signed up with.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1 space-y-1">
            <Label htmlFor="team-email">Email</Label>
            <Input
              id="team-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@example.com"
            />
          </div>
          <div className="space-y-1">
            <Label>Role</Label>
            <Select value={role} onValueChange={(value) => setRole(value as AssignableRole)}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASSIGNABLE_ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={addMember} disabled={busy}>
            {busy ? "Adding..." : "Add"}
          </Button>
        </div>
      </div>
    </div>
  );
}
