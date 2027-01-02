import { useMemo, useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { getErrorMessage } from "@/lib/utils";
import { rpcAdmin } from "@/components/jaylor/admin/shared";
import type { TeamRole } from "@/components/jaylor/admin/team-tab";
import {
  parseCsv,
  csvRowsToRecords,
  planImport,
  prospectsToCsv,
  type ImportPlanRow,
} from "@/lib/prospect-csv";

type Prospect = Database["public"]["Tables"]["prospects"]["Row"];
type ProspectActivity = Database["public"]["Tables"]["prospect_activities"]["Row"];
type ProspectStageHistory = Database["public"]["Tables"]["prospect_stage_history"]["Row"];
type ScoreRule = Database["public"]["Tables"]["prospect_score_rules"]["Row"];
type ImportBatch = Database["public"]["Tables"]["prospect_import_batches"]["Row"];

type TeamMember = {
  user_id: string;
  email: string | null;
  full_name: string | null;
  role: TeamRole;
  label: string | null;
  created_at: string;
  is_you: boolean;
};

const STAGES = [
  "identified",
  "contacted",
  "demonstrated",
  "onboarding",
  "activated",
  "converted",
] as const;
const ALL_STAGES = [...STAGES, "lost"] as const;
type Stage = (typeof ALL_STAGES)[number];

const STAGE_LABELS: Record<Stage, string> = {
  identified: "Identified",
  contacted: "Contacted",
  demonstrated: "Demonstrated",
  onboarding: "Onboarding",
  activated: "Activated",
  converted: "Converted",
  lost: "Lost",
};

const ACTIVITY_TYPES = ["call", "email", "whatsapp", "meeting", "demo", "note"] as const;
type ActivityType = (typeof ACTIVITY_TYPES)[number];

const ACTIVITY_LABELS: Record<ActivityType, string> = {
  call: "Call",
  email: "Email",
  whatsapp: "WhatsApp",
  meeting: "Meeting",
  demo: "Demo",
  note: "Note",
};

type EditableFields = {
  business_name: string;
  contact_name: string;
  email: string;
  phone: string;
  business_type: string;
  location: string;
  business_size: string;
  current_tools: string;
  acquisition_channel: string;
  notes: string;
};

const EMPTY_FIELDS: EditableFields = {
  business_name: "",
  contact_name: "",
  email: "",
  phone: "",
  business_type: "",
  location: "",
  current_tools: "",
  business_size: "",
  acquisition_channel: "",
  notes: "",
};

const SCORE_FIELDS = [
  "business_type",
  "business_size",
  "acquisition_channel",
  "current_tools",
  "location",
] as const;
type ScoreField = (typeof SCORE_FIELDS)[number];

const SCORE_FIELD_LABELS: Record<ScoreField, string> = {
  business_type: "Business type",
  business_size: "Business size",
  acquisition_channel: "Acquisition channel",
  current_tools: "Current tools",
  location: "Location",
};

const SCORE_OPERATORS = ["equals", "not_null", "is_null"] as const;
type ScoreOperator = (typeof SCORE_OPERATORS)[number];

const SCORE_OPERATOR_LABELS: Record<ScoreOperator, string> = {
  equals: "Equals",
  not_null: "Is set",
  is_null: "Is empty",
};

function daysOverdueLabel(nextFollowUpAt: string) {
  const due = new Date(nextFollowUpAt).getTime();
  const now = Date.now();
  const diffDays = Math.floor((now - due) / 86_400_000);
  if (diffDays <= 0) return "Due today";
  if (diffDays === 1) return "1 day overdue";
  return `${diffDays} days overdue`;
}

function canAssign(myRole: TeamRole | null) {
  return myRole === "super_admin" || myRole === "admin" || myRole === "growth_admin";
}

function isValidImportRow(row: ImportPlanRow): row is Extract<ImportPlanRow, { status: "valid" }> {
  return row.status === "valid";
}

function exportProspectsCsv(prospects: Prospect[]) {
  const csv = prospectsToCsv(
    prospects.map((p) => ({
      business_name: p.business_name,
      contact_name: p.contact_name,
      email: p.email,
      phone: p.phone,
      business_type: p.business_type,
      business_size: p.business_size,
      location: p.location,
      current_tools: p.current_tools,
      acquisition_channel: p.acquisition_channel,
      stage: p.stage,
      notes: p.notes,
    })),
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jaylor-prospects-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function memberLabel(member: TeamMember | undefined, fallbackId: string | null) {
  if (!member) return fallbackId ? "Unknown teammate" : "Unassigned";
  return member.full_name || member.email || member.user_id;
}

export function ProspectsTab({ myRole }: { myRole: TeamRole | null }) {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"board" | "table" | "today">("board");
  const [openId, setOpenId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const { data: prospects, isLoading } = useQuery({
    queryKey: ["admin-prospects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prospects")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: team } = useQuery({
    queryKey: ["admin-team"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_list_team", {});
      if (error) throw error;
      return data as unknown as TeamMember[];
    },
  });

  const teamById = useMemo(() => {
    const map = new Map<string, TeamMember>();
    (team ?? []).forEach((m) => map.set(m.user_id, m));
    return map;
  }, [team]);

  const assignableTeam = useMemo(
    () => (team ?? []).filter((m) => m.role === "sales_rep" || m.role === "customer_success"),
    [team],
  );

  const open = prospects?.find((p) => p.id === openId) ?? null;

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={view === "board" ? "default" : "outline"}
            onClick={() => setView("board")}
          >
            Board
          </Button>
          <Button
            size="sm"
            variant={view === "table" ? "default" : "outline"}
            onClick={() => setView("table")}
          >
            Table
          </Button>
          <Button
            size="sm"
            variant={view === "today" ? "default" : "outline"}
            onClick={() => setView("today")}
          >
            Today
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {canAssign(myRole) && (
            <>
              <Button size="sm" variant="outline" onClick={() => setRulesOpen(true)}>
                Scoring rules
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => exportProspectsCsv(prospects ?? [])}
                disabled={!prospects || prospects.length === 0}
              >
                Export CSV
              </Button>
              <Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
                Import CSV
              </Button>
              <Button size="sm" variant="outline" onClick={() => setHistoryOpen(true)}>
                Recent imports
              </Button>
            </>
          )}
          <Button size="sm" onClick={() => setAddOpen(true)}>
            Add prospect
          </Button>
        </div>
      </div>

      {!prospects || prospects.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No prospects yet. Add one to start tracking the pipeline.
        </p>
      ) : view === "board" ? (
        <BoardView prospects={prospects} teamById={teamById} onOpen={setOpenId} />
      ) : view === "table" ? (
        <TableView prospects={prospects} teamById={teamById} onOpen={setOpenId} />
      ) : (
        <TodayView prospects={prospects} teamById={teamById} myRole={myRole} onOpen={setOpenId} />
      )}

      <ProspectDetailSheet
        prospect={open}
        myRole={myRole}
        assignableTeam={assignableTeam}
        teamById={teamById}
        onClose={() => setOpenId(null)}
      />

      <AddProspectDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        myRole={myRole}
        assignableTeam={assignableTeam}
        onCreated={(id) => {
          queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
          setOpenId(id);
        }}
      />

      {canAssign(myRole) && <ScoringRulesDialog open={rulesOpen} onOpenChange={setRulesOpen} />}

      {canAssign(myRole) && (
        <ImportProspectsDialog
          open={importOpen}
          onOpenChange={setImportOpen}
          onImported={() => {
            queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
            queryClient.invalidateQueries({ queryKey: ["prospect-import-batches"] });
          }}
        />
      )}

      {canAssign(myRole) && (
        <ImportHistoryDialog open={historyOpen} onOpenChange={setHistoryOpen} />
      )}
    </div>
  );
}

function TodayView({
  prospects,
  teamById,
  myRole,
  onOpen,
}: {
  prospects: Prospect[];
  teamById: Map<string, TeamMember>;
  myRole: TeamRole | null;
  onOpen: (id: string) => void;
}) {
  const now = Date.now();
  const dueFollowUps = prospects
    .filter((p) => p.next_follow_up_at && new Date(p.next_follow_up_at).getTime() <= now)
    .sort(
      (a, b) =>
        new Date(a.next_follow_up_at as string).getTime() -
        new Date(b.next_follow_up_at as string).getTime(),
    );
  const unassigned = canAssign(myRole)
    ? prospects
        .filter((p) => !p.assigned_to)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    : [];

  if (dueFollowUps.length === 0 && unassigned.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nothing due today. Follow-ups and unassigned prospects will show up here.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {dueFollowUps.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Due or overdue follow-ups</p>
          <div className="space-y-2">
            {dueFollowUps.map((p) => {
              const assignee = p.assigned_to ? teamById.get(p.assigned_to) : undefined;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpen(p.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-foreground/30"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.business_name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {memberLabel(assignee, p.assigned_to)}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    {daysOverdueLabel(p.next_follow_up_at as string)}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {canAssign(myRole) && unassigned.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Unassigned prospects</p>
          <div className="space-y-2">
            {unassigned.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onOpen(p.id)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-foreground/30"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.business_name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.acquisition_channel || "No channel recorded"}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(p.created_at).toLocaleDateString()}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ScoringRulesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [field, setField] = useState<ScoreField>("business_type");
  const [operator, setOperator] = useState<ScoreOperator>("equals");
  const [value, setValue] = useState("");
  const [points, setPoints] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [recomputing, setRecomputing] = useState(false);

  const { data: rules } = useQuery({
    queryKey: ["prospect-score-rules"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prospect_score_rules")
        .select("*")
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  async function toggleActive(rule: ScoreRule) {
    try {
      const { error } = await supabase
        .from("prospect_score_rules")
        .update({ active: !rule.active })
        .eq("id", rule.id);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["prospect-score-rules"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update this rule"));
    }
  }

  async function deleteRule(rule: ScoreRule) {
    try {
      const { error } = await supabase.from("prospect_score_rules").delete().eq("id", rule.id);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["prospect-score-rules"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete this rule"));
    }
  }

  async function addRule() {
    const pointsNum = Number(points);
    if (!points.trim() || Number.isNaN(pointsNum)) {
      toast.error("Enter a points value");
      return;
    }
    if (operator === "equals" && !value.trim()) {
      toast.error("Enter a value for an 'equals' rule");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.from("prospect_score_rules").insert({
        field,
        operator,
        value: operator === "equals" ? value.trim() : null,
        points: pointsNum,
        label: label.trim() || null,
      });
      if (error) throw error;
      setValue("");
      setPoints("");
      setLabel("");
      queryClient.invalidateQueries({ queryKey: ["prospect-score-rules"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not add this rule"));
    } finally {
      setBusy(false);
    }
  }

  async function recomputeAll() {
    setRecomputing(true);
    try {
      const { data, error } = await rpcAdmin("admin_recompute_all_prospect_scores", {});
      if (error) throw error;
      const count = data as unknown as number;
      toast.success(`${count} prospect${count === 1 ? "" : "s"} rescored`);
      queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not recompute scores"));
    } finally {
      setRecomputing(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Scoring rules</DialogTitle>
          <DialogDescription>
            Each active rule adds its points to a prospect's score when it matches.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {(rules ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground">No rules yet.</p>
          )}
          {(rules ?? []).map((rule) => (
            <div
              key={rule.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-border p-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm">
                  {SCORE_FIELD_LABELS[rule.field as ScoreField] ?? rule.field}{" "}
                  {SCORE_OPERATOR_LABELS[rule.operator as ScoreOperator] ?? rule.operator}
                  {rule.operator === "equals" && rule.value ? ` "${rule.value}"` : ""}
                  {" · "}
                  {rule.points >= 0 ? `+${rule.points}` : rule.points}
                </p>
                {rule.label && (
                  <p className="truncate text-xs text-muted-foreground">{rule.label}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Switch checked={rule.active} onCheckedChange={() => toggleActive(rule)} />
                <Button size="sm" variant="outline" onClick={() => deleteRule(rule)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-sm font-semibold">Add a rule</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>Field</Label>
              <Select value={field} onValueChange={(v) => setField(v as ScoreField)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCORE_FIELDS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {SCORE_FIELD_LABELS[f]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Operator</Label>
              <Select value={operator} onValueChange={(v) => setOperator(v as ScoreOperator)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCORE_OPERATORS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {SCORE_OPERATOR_LABELS[o]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {operator === "equals" && (
              <div className="col-span-2 space-y-1">
                <Label>Value</Label>
                <Input value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
            )}
            <div className="space-y-1">
              <Label>Points</Label>
              <Input type="number" value={points} onChange={(e) => setPoints(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Label (optional)</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} />
            </div>
          </div>
          <Button size="sm" onClick={addRule} disabled={busy}>
            {busy ? "Adding..." : "Add rule"}
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={recomputeAll} disabled={recomputing}>
            {recomputing ? "Recomputing..." : "Recompute all scores"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ImportProspectsDialog({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void;
}) {
  const [step, setStep] = useState<"pick" | "preview">("pick");
  const [fileName, setFileName] = useState("");
  const [plan, setPlan] = useState<ImportPlanRow[]>([]);
  const [unknownHeaders, setUnknownHeaders] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);

  function reset() {
    setStep("pick");
    setFileName("");
    setPlan([]);
    setUnknownHeaders([]);
    setParseError(null);
  }

  async function handleFile(file: File) {
    setParseError(null);
    setParsing(true);
    try {
      const text = await file.text();
      const rows = parseCsv(text);
      const {
        records,
        unknownHeaders: unrecognized,
        missingRequiredHeader,
      } = csvRowsToRecords(rows);
      if (missingRequiredHeader) {
        setParseError("This CSV needs a business_name column.");
        return;
      }
      const { data: existing, error } = await supabase.from("prospects").select("email, phone");
      if (error) throw error;
      setUnknownHeaders(unrecognized);
      setFileName(file.name);
      setPlan(planImport(records, existing ?? []));
      setStep("preview");
    } catch (error) {
      setParseError(getErrorMessage(error, "Could not read this file"));
    } finally {
      setParsing(false);
    }
  }

  async function confirmImport() {
    const validRows = plan.filter(isValidImportRow);
    if (validRows.length === 0) return;
    setImporting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Not signed in");

      const { data: batch, error: batchError } = await supabase
        .from("prospect_import_batches")
        .insert({ filename: fileName, row_count: validRows.length, created_by: userId })
        .select()
        .single();
      if (batchError) throw batchError;

      const { error: insertError } = await supabase.from("prospects").insert(
        validRows.map((r) => ({
          ...r.data,
          import_batch_id: batch.id,
          created_by: userId,
        })),
      );
      if (insertError) throw insertError;

      toast.success(`${validRows.length} prospect${validRows.length === 1 ? "" : "s"} imported`);
      onImported();
      onOpenChange(false);
      reset();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not complete the import"));
    } finally {
      setImporting(false);
    }
  }

  const validCount = plan.filter((r) => r.status === "valid").length;
  const duplicateCount = plan.filter((r) => r.status === "duplicate").length;
  const errorCount = plan.filter((r) => r.status === "error").length;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import prospects from CSV</DialogTitle>
          <DialogDescription>
            Columns: business_name (required), contact_name, email, phone, business_type,
            business_size, location, current_tools, acquisition_channel, stage, notes.
          </DialogDescription>
        </DialogHeader>

        {step === "pick" ? (
          <div className="space-y-2">
            <Input
              type="file"
              accept=".csv,text/csv"
              disabled={parsing}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            {parsing && <p className="text-sm text-muted-foreground">Reading file...</p>}
            {parseError && <p className="text-sm text-destructive">{parseError}</p>}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm">
              <span className="font-medium">{validCount}</span> will be imported,{" "}
              <span className="font-medium">{duplicateCount}</span> skipped as duplicates,{" "}
              <span className="font-medium">{errorCount}</span> have errors.
            </p>
            {errorCount > 0 && (
              <p className="text-xs text-muted-foreground">
                Rows with errors are skipped, not blocking the rest of the import. Fix them in the
                file and re-import if you want those rows too.
              </p>
            )}
            {unknownHeaders.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Ignored unrecognized column{unknownHeaders.length === 1 ? "" : "s"}:{" "}
                {unknownHeaders.join(", ")}
              </p>
            )}
            <div className="max-h-80 overflow-y-auto rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Row</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plan.map((row) => (
                    <TableRow key={row.rowNumber}>
                      <TableCell className="text-muted-foreground">{row.rowNumber}</TableCell>
                      <TableCell className="font-medium">
                        {row.status === "error"
                          ? row.raw.business_name || "—"
                          : row.data.business_name}
                      </TableCell>
                      <TableCell>
                        {row.status === "valid" && <Badge>Valid</Badge>}
                        {row.status === "duplicate" && <Badge variant="secondary">Duplicate</Badge>}
                        {row.status === "error" && <Badge variant="destructive">Error</Badge>}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {row.status === "error" ? row.errors.join("; ") : ""}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <DialogFooter>
          {step === "preview" && (
            <Button variant="outline" onClick={reset} disabled={importing}>
              Choose a different file
            </Button>
          )}
          {step === "preview" && (
            <Button onClick={confirmImport} disabled={importing || validCount === 0}>
              {importing ? "Importing..." : `Confirm import (${validCount})`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ImportHistoryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [undoingId, setUndoingId] = useState<string | null>(null);

  const { data: batches } = useQuery({
    queryKey: ["prospect-import-batches"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prospect_import_batches")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  async function undo(batch: ImportBatch) {
    if (
      !window.confirm(
        `Undo this import? This removes all ${batch.row_count} prospect${batch.row_count === 1 ? "" : "s"} it added.`,
      )
    ) {
      return;
    }
    setUndoingId(batch.id);
    try {
      const { data, error } = await rpcAdmin("admin_rollback_prospect_import", {
        p_batch_id: batch.id,
      });
      if (error) throw error;
      const deleted = data as unknown as number;
      toast.success(`${deleted} prospect${deleted === 1 ? "" : "s"} removed`);
      queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
      queryClient.invalidateQueries({ queryKey: ["prospect-import-batches"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not undo this import"));
    } finally {
      setUndoingId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Recent imports</DialogTitle>
          <DialogDescription>
            The last 10 CSV imports. Undoing removes every prospect it added.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {(batches ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground">No imports yet.</p>
          )}
          {(batches ?? []).map((batch) => (
            <div
              key={batch.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-border p-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {batch.filename || "Untitled import"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {batch.row_count} row{batch.row_count === 1 ? "" : "s"} ·{" "}
                  {new Date(batch.created_at).toLocaleString()}
                </p>
              </div>
              {batch.rolled_back_at ? (
                <Badge variant="outline" className="shrink-0">
                  Rolled back
                </Badge>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => undo(batch)}
                  disabled={undoingId === batch.id}
                >
                  {undoingId === batch.id ? "Undoing..." : "Undo"}
                </Button>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProspectCard({
  prospect,
  teamById,
  onOpen,
}: {
  prospect: Prospect;
  teamById: Map<string, TeamMember>;
  onOpen: (id: string) => void;
}) {
  const assignee = prospect.assigned_to ? teamById.get(prospect.assigned_to) : undefined;
  const contactLine = [prospect.contact_name, prospect.phone, prospect.email]
    .filter(Boolean)
    .join(" · ");
  return (
    <button
      type="button"
      onClick={() => onOpen(prospect.id)}
      className="w-full rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-foreground/30"
    >
      <p className="truncate font-medium">{prospect.business_name}</p>
      {contactLine && (
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{contactLine}</p>
      )}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="truncate text-xs text-muted-foreground">
          {memberLabel(assignee, prospect.assigned_to)}
        </span>
        {prospect.score != null && (
          <Badge variant="outline" className="shrink-0">
            {prospect.score}
          </Badge>
        )}
      </div>
    </button>
  );
}

function BoardView({
  prospects,
  teamById,
  onOpen,
}: {
  prospects: Prospect[];
  teamById: Map<string, TeamMember>;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {ALL_STAGES.map((stage) => {
        const column = prospects.filter((p) => p.stage === stage);
        const isLost = stage === "lost";
        return (
          <div
            key={stage}
            className={`w-64 shrink-0 rounded-xl border border-border p-3 ${
              isLost ? "bg-muted/40 opacity-80" : "bg-background"
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold">{STAGE_LABELS[stage]}</p>
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-muted-foreground">
                {column.length}
              </span>
            </div>
            <div className="space-y-2">
              {column.map((p) => (
                <ProspectCard key={p.id} prospect={p} teamById={teamById} onOpen={onOpen} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TableView({
  prospects,
  teamById,
  onOpen,
}: {
  prospects: Prospect[];
  teamById: Map<string, TeamMember>;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Business</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead>Assigned to</TableHead>
            <TableHead>Channel</TableHead>
            <TableHead>Last updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prospects.map((p) => {
            const assignee = p.assigned_to ? teamById.get(p.assigned_to) : undefined;
            return (
              <TableRow key={p.id} className="cursor-pointer" onClick={() => onOpen(p.id)}>
                <TableCell className="font-medium">{p.business_name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {[p.contact_name, p.email].filter(Boolean).join(" · ") || "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={p.stage === "lost" ? "outline" : "secondary"}>
                    {STAGE_LABELS[p.stage as Stage] ?? p.stage}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {memberLabel(assignee, p.assigned_to)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {p.acquisition_channel || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(p.updated_at).toLocaleDateString()}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

type TimelineEntry =
  | { kind: "activity"; at: string; activity: ProspectActivity }
  | { kind: "stage"; at: string; history: ProspectStageHistory };

function ProspectDetailSheet({
  prospect,
  myRole,
  assignableTeam,
  teamById,
  onClose,
}: {
  prospect: Prospect | null;
  myRole: TeamRole | null;
  assignableTeam: TeamMember[];
  teamById: Map<string, TeamMember>;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [fields, setFields] = useState<EditableFields>(EMPTY_FIELDS);
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [activityType, setActivityType] = useState<ActivityType>("note");
  const [activitySummary, setActivitySummary] = useState("");
  const [saving, setSaving] = useState(false);

  if (prospect && loadedFor !== prospect.id) {
    setFields({
      business_name: prospect.business_name ?? "",
      contact_name: prospect.contact_name ?? "",
      email: prospect.email ?? "",
      phone: prospect.phone ?? "",
      business_type: prospect.business_type ?? "",
      location: prospect.location ?? "",
      business_size: prospect.business_size ?? "",
      current_tools: prospect.current_tools ?? "",
      acquisition_channel: prospect.acquisition_channel ?? "",
      notes: prospect.notes ?? "",
    });
    setNextFollowUpAt(prospect.next_follow_up_at ? prospect.next_follow_up_at.slice(0, 10) : "");
    setLoadedFor(prospect.id);
  }

  const { data: activities } = useQuery({
    queryKey: ["prospect-activity", prospect?.id],
    enabled: !!prospect,
    queryFn: async () => {
      const [activityRes, historyRes] = await Promise.all([
        supabase
          .from("prospect_activities")
          .select("*")
          .eq("prospect_id", prospect!.id)
          .order("occurred_at", { ascending: false }),
        supabase
          .from("prospect_stage_history")
          .select("*")
          .eq("prospect_id", prospect!.id)
          .order("created_at", { ascending: false }),
      ]);
      if (activityRes.error) throw activityRes.error;
      if (historyRes.error) throw historyRes.error;
      const entries: TimelineEntry[] = [
        ...activityRes.data.map((a): TimelineEntry => ({
          kind: "activity",
          at: a.occurred_at,
          activity: a,
        })),
        ...historyRes.data.map((h): TimelineEntry => ({
          kind: "stage",
          at: h.created_at,
          history: h,
        })),
      ];
      entries.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
      return entries;
    },
  });

  async function save() {
    if (!prospect) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("prospects")
        .update({
          business_name: fields.business_name,
          contact_name: fields.contact_name || null,
          email: fields.email || null,
          phone: fields.phone || null,
          business_type: fields.business_type || null,
          location: fields.location || null,
          business_size: fields.business_size || null,
          current_tools: fields.current_tools || null,
          acquisition_channel: fields.acquisition_channel || null,
          notes: fields.notes || null,
          next_follow_up_at: nextFollowUpAt ? new Date(nextFollowUpAt).toISOString() : null,
        })
        .eq("id", prospect.id);
      if (error) throw error;
      toast.success("Saved");
      queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save this prospect"));
    } finally {
      setSaving(false);
    }
  }

  async function changeStage(nextStage: Stage) {
    if (!prospect) return;
    try {
      const { error } = await supabase
        .from("prospects")
        .update({ stage: nextStage })
        .eq("id", prospect.id);
      if (error) throw error;
      toast.success("Stage updated");
      queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
      queryClient.invalidateQueries({ queryKey: ["prospect-activity", prospect.id] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the stage"));
    }
  }

  async function changeAssignee(nextUserId: string) {
    if (!prospect) return;
    try {
      const { error } = await supabase
        .from("prospects")
        .update({ assigned_to: nextUserId === "unassigned" ? null : nextUserId })
        .eq("id", prospect.id);
      if (error) throw error;
      toast.success("Assignment updated");
      queryClient.invalidateQueries({ queryKey: ["admin-prospects"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the assignment"));
    }
  }

  async function logActivity() {
    if (!prospect || !activitySummary.trim()) {
      toast.error("Write a summary first");
      return;
    }
    try {
      const { error } = await supabase.from("prospect_activities").insert({
        prospect_id: prospect.id,
        activity_type: activityType,
        summary: activitySummary.trim(),
      });
      if (error) throw error;
      setActivitySummary("");
      queryClient.invalidateQueries({ queryKey: ["prospect-activity", prospect.id] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not log this activity"));
    }
  }

  const assignee = prospect?.assigned_to ? teamById.get(prospect.assigned_to) : undefined;

  return (
    <Sheet open={!!prospect} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        {prospect && (
          <>
            <SheetHeader>
              <SheetTitle>{prospect.business_name}</SheetTitle>
              <SheetDescription>
                Added {new Date(prospect.created_at).toLocaleDateString()}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {prospect.score != null && <Badge variant="outline">Score: {prospect.score}</Badge>}
              {prospect.converted_at && <Badge>Converted</Badge>}
              {prospect.stage === "lost" && prospect.lost_reason && (
                <Badge variant="outline">Lost: {prospect.lost_reason}</Badge>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1">
                <Label>Stage</Label>
                <Select value={prospect.stage} onValueChange={(v) => changeStage(v as Stage)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_STAGES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STAGE_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2 space-y-1">
                <Label>Assigned to</Label>
                {canAssign(myRole) ? (
                  <Select
                    value={prospect.assigned_to ?? "unassigned"}
                    onValueChange={(v) => changeAssignee(v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {assignableTeam.map((m) => (
                        <SelectItem key={m.user_id} value={m.user_id}>
                          {memberLabel(m, m.user_id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {memberLabel(assignee, prospect.assigned_to)}
                  </p>
                )}
              </div>

              <div className="col-span-2 space-y-1">
                <Label>Next follow-up</Label>
                <Input
                  type="date"
                  value={nextFollowUpAt}
                  onChange={(e) => setNextFollowUpAt(e.target.value)}
                />
              </div>

              <Field
                label="Business name"
                value={fields.business_name}
                onChange={(v) => setFields((f) => ({ ...f, business_name: v }))}
                full
              />
              <Field
                label="Contact name"
                value={fields.contact_name}
                onChange={(v) => setFields((f) => ({ ...f, contact_name: v }))}
              />
              <Field
                label="Phone"
                value={fields.phone}
                onChange={(v) => setFields((f) => ({ ...f, phone: v }))}
              />
              <Field
                label="Email"
                value={fields.email}
                onChange={(v) => setFields((f) => ({ ...f, email: v }))}
                full
              />
              <Field
                label="Business type"
                value={fields.business_type}
                onChange={(v) => setFields((f) => ({ ...f, business_type: v }))}
              />
              <Field
                label="Location"
                value={fields.location}
                onChange={(v) => setFields((f) => ({ ...f, location: v }))}
              />
              <Field
                label="Business size"
                value={fields.business_size}
                onChange={(v) => setFields((f) => ({ ...f, business_size: v }))}
              />
              <Field
                label="Current tools"
                value={fields.current_tools}
                onChange={(v) => setFields((f) => ({ ...f, current_tools: v }))}
              />
              <Field
                label="Acquisition channel"
                value={fields.acquisition_channel}
                onChange={(v) => setFields((f) => ({ ...f, acquisition_channel: v }))}
                full
              />

              <div className="col-span-2 space-y-1">
                <Label>Notes</Label>
                <Textarea
                  value={fields.notes}
                  onChange={(e) => setFields((f) => ({ ...f, notes: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>

            <Button className="mt-3 w-full" onClick={save} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>

            <div className="mt-6 space-y-2 border-t border-border pt-4">
              <p className="text-sm font-semibold">Log activity</p>
              <div className="flex flex-wrap items-end gap-2">
                <div className="space-y-1">
                  <Select
                    value={activityType}
                    onValueChange={(v) => setActivityType(v as ActivityType)}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ACTIVITY_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {ACTIVITY_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-[160px] flex-1 space-y-1">
                  <Textarea
                    value={activitySummary}
                    onChange={(e) => setActivitySummary(e.target.value)}
                    placeholder="What happened?"
                    rows={1}
                  />
                </div>
                <Button size="sm" onClick={logActivity}>
                  Log
                </Button>
              </div>

              <div className="mt-3 space-y-2">
                {(activities ?? []).map((entry) =>
                  entry.kind === "activity" ? (
                    <div key={entry.activity.id} className="rounded-lg border border-border p-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="outline" className="shrink-0">
                          {ACTIVITY_LABELS[entry.activity.activity_type as ActivityType] ??
                            entry.activity.activity_type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.activity.occurred_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">{entry.activity.summary}</p>
                    </div>
                  ) : (
                    <p key={entry.history.id} className="text-xs text-muted-foreground">
                      Stage changed:{" "}
                      {entry.history.from_stage
                        ? `${STAGE_LABELS[entry.history.from_stage as Stage] ?? entry.history.from_stage} → `
                        : ""}
                      {STAGE_LABELS[entry.history.to_stage as Stage] ?? entry.history.to_stage} ·{" "}
                      {new Date(entry.history.created_at).toLocaleString()}
                    </p>
                  ),
                )}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Field({
  label,
  value,
  onChange,
  full,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  full?: boolean;
}) {
  return (
    <div className={`space-y-1 ${full ? "col-span-2" : ""}`}>
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function AddProspectDialog({
  open,
  onOpenChange,
  myRole,
  assignableTeam,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  myRole: TeamRole | null;
  assignableTeam: TeamMember[];
  onCreated: (id: string) => void;
}) {
  const [fields, setFields] = useState<EditableFields>(EMPTY_FIELDS);
  const [assignedTo, setAssignedTo] = useState<string>("unassigned");
  const [busy, setBusy] = useState(false);

  function reset() {
    setFields(EMPTY_FIELDS);
    setAssignedTo("unassigned");
  }

  async function create() {
    if (!fields.business_name.trim()) {
      toast.error("Enter a business name");
      return;
    }
    setBusy(true);
    try {
      let assigned_to: string | null = assignedTo === "unassigned" ? null : assignedTo;
      if (myRole === "sales_rep") {
        const { data: userData } = await supabase.auth.getUser();
        assigned_to = userData.user?.id ?? null;
      }
      const { data, error } = await supabase
        .from("prospects")
        .insert({
          business_name: fields.business_name.trim(),
          contact_name: fields.contact_name || null,
          email: fields.email || null,
          phone: fields.phone || null,
          business_type: fields.business_type || null,
          location: fields.location || null,
          business_size: fields.business_size || null,
          current_tools: fields.current_tools || null,
          acquisition_channel: fields.acquisition_channel || null,
          notes: fields.notes || null,
          assigned_to,
        })
        .select()
        .single();
      if (error) throw error;
      toast.success("Prospect added");
      reset();
      onOpenChange(false);
      onCreated(data.id);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not add this prospect"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add prospect</DialogTitle>
          <DialogDescription>
            Start tracking a new fashion business in the pipeline.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Business name"
            value={fields.business_name}
            onChange={(v) => setFields((f) => ({ ...f, business_name: v }))}
            full
          />
          <Field
            label="Contact name"
            value={fields.contact_name}
            onChange={(v) => setFields((f) => ({ ...f, contact_name: v }))}
          />
          <Field
            label="Phone"
            value={fields.phone}
            onChange={(v) => setFields((f) => ({ ...f, phone: v }))}
          />
          <Field
            label="Email"
            value={fields.email}
            onChange={(v) => setFields((f) => ({ ...f, email: v }))}
            full
          />
          <Field
            label="Business type"
            value={fields.business_type}
            onChange={(v) => setFields((f) => ({ ...f, business_type: v }))}
          />
          <Field
            label="Location"
            value={fields.location}
            onChange={(v) => setFields((f) => ({ ...f, location: v }))}
          />
          <Field
            label="Business size"
            value={fields.business_size}
            onChange={(v) => setFields((f) => ({ ...f, business_size: v }))}
          />
          <Field
            label="Current tools"
            value={fields.current_tools}
            onChange={(v) => setFields((f) => ({ ...f, current_tools: v }))}
          />
          <Field
            label="Acquisition channel"
            value={fields.acquisition_channel}
            onChange={(v) => setFields((f) => ({ ...f, acquisition_channel: v }))}
            full
          />
          <div className="col-span-2 space-y-1">
            <Label>Notes</Label>
            <Textarea
              value={fields.notes}
              onChange={(e) => setFields((f) => ({ ...f, notes: e.target.value }))}
              rows={2}
            />
          </div>
          {canAssign(myRole) && (
            <div className="col-span-2 space-y-1">
              <Label>Assigned to</Label>
              <Select value={assignedTo} onValueChange={setAssignedTo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {assignableTeam.map((m) => (
                    <SelectItem key={m.user_id} value={m.user_id}>
                      {memberLabel(m, m.user_id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={create} disabled={busy}>
            {busy ? "Adding..." : "Add prospect"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
