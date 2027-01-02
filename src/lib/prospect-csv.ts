/**
 * Pure, framework-free CSV parsing/serialization/validation for the
 * Prospects import/export feature (Stage 5 of the growth/CRM build).
 * Kept dependency-free (hand-written RFC 4180-ish parser) rather than
 * pulling in a CSV library for this one, well-scoped need.
 */

export const PROSPECT_STAGES = [
  "identified",
  "contacted",
  "demonstrated",
  "onboarding",
  "activated",
  "converted",
  "lost",
] as const;

export type ProspectStage = (typeof PROSPECT_STAGES)[number];

export const PROSPECT_CSV_HEADERS = [
  "business_name",
  "contact_name",
  "email",
  "phone",
  "business_type",
  "business_size",
  "location",
  "current_tools",
  "acquisition_channel",
  "stage",
  "notes",
] as const;

export type ProspectCsvField = (typeof PROSPECT_CSV_HEADERS)[number];

export type ProspectCsvRecord = Record<ProspectCsvField, string>;

export type ProspectImportRow = {
  business_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  business_type: string | null;
  business_size: string | null;
  location: string | null;
  current_tools: string | null;
  acquisition_channel: string | null;
  stage: ProspectStage;
  notes: string | null;
};

/** Serializes a single CSV field, quoting it only when required by RFC 4180. */
function serializeField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n") || value.includes("\r")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function rowsToCsv(rows: string[][]): string {
  return rows.map((row) => row.map(serializeField).join(",")).join("\r\n");
}

export function prospectsToCsv(
  prospects: Array<Partial<Record<ProspectCsvField, string | null>>>,
): string {
  const header = [...PROSPECT_CSV_HEADERS];
  const body = prospects.map((p) => PROSPECT_CSV_HEADERS.map((h) => p[h] ?? ""));
  return rowsToCsv([header, ...body]);
}

/**
 * RFC 4180-ish CSV parser: handles quoted fields, embedded commas/quotes
 * (via doubled "" escaping), and both \n and \r\n line endings. Returns
 * one string[] per row, including the header row as rows[0].
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;
  const n = text.length;

  function endField() {
    row.push(field);
    field = "";
  }
  function endRow() {
    endField();
    rows.push(row);
    row = [];
  }

  while (i < n) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += c;
      i += 1;
      continue;
    }
    if (c === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (c === ",") {
      endField();
      i += 1;
      continue;
    }
    if (c === "\r") {
      if (text[i + 1] === "\n") i += 1;
      endRow();
      i += 1;
      continue;
    }
    if (c === "\n") {
      endRow();
      i += 1;
      continue;
    }
    field += c;
    i += 1;
  }
  // Trailing field/row (file may or may not end with a newline).
  if (field.length > 0 || row.length > 0) {
    endRow();
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export function csvRowsToRecords(rows: string[][]): {
  records: ProspectCsvRecord[];
  unknownHeaders: string[];
  missingRequiredHeader: boolean;
} {
  const headerRow = rows[0];
  if (!headerRow) {
    return { records: [], unknownHeaders: [], missingRequiredHeader: true };
  }
  const header = headerRow.map((h) => h.trim().toLowerCase());
  const missingRequiredHeader = !header.includes("business_name");
  const unknownHeaders = header.filter(
    (h) => !(PROSPECT_CSV_HEADERS as readonly string[]).includes(h),
  );

  const records: ProspectCsvRecord[] = rows.slice(1).map((row) => {
    const rec = {} as ProspectCsvRecord;
    for (const field of PROSPECT_CSV_HEADERS) rec[field] = "";
    header.forEach((h, idx) => {
      if ((PROSPECT_CSV_HEADERS as readonly string[]).includes(h)) {
        rec[h as ProspectCsvField] = (row[idx] ?? "").trim();
      }
    });
    return rec;
  });

  return { records, unknownHeaders, missingRequiredHeader };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RowValidationResult =
  { valid: true; data: ProspectImportRow } | { valid: false; errors: string[] };

export function validateImportRecord(rec: ProspectCsvRecord): RowValidationResult {
  const errors: string[] = [];

  const businessName = rec.business_name.trim();
  if (!businessName) errors.push("business_name is required");

  const email = rec.email.trim();
  if (email && !EMAIL_RE.test(email)) errors.push(`invalid email: "${email}"`);

  const stageRaw = rec.stage.trim().toLowerCase();
  let stage: ProspectStage = "identified";
  if (stageRaw) {
    if (!(PROSPECT_STAGES as readonly string[]).includes(stageRaw)) {
      errors.push(`invalid stage "${stageRaw}" (expected one of: ${PROSPECT_STAGES.join(", ")})`);
    } else {
      stage = stageRaw as ProspectStage;
    }
  }

  if (errors.length > 0) return { valid: false, errors };

  const orNull = (v: string) => (v.trim() ? v.trim() : null);
  return {
    valid: true,
    data: {
      business_name: businessName,
      contact_name: orNull(rec.contact_name),
      email: email || null,
      phone: orNull(rec.phone),
      business_type: orNull(rec.business_type),
      business_size: orNull(rec.business_size),
      location: orNull(rec.location),
      current_tools: orNull(rec.current_tools),
      acquisition_channel: orNull(rec.acquisition_channel),
      stage,
      notes: orNull(rec.notes),
    },
  };
}

export type ExistingProspectKey = { email: string | null; phone: string | null };

function normalize(v: string | null): string | null {
  if (!v) return null;
  const t = v.trim().toLowerCase();
  return t || null;
}

/** True if a row's email or phone exactly matches an already-known prospect. */
export function isDuplicate(row: ProspectImportRow, existing: ExistingProspectKey[]): boolean {
  const email = normalize(row.email);
  const phone = normalize(row.phone);
  if (!email && !phone) return false;
  return existing.some((e) => {
    const eEmail = normalize(e.email);
    const ePhone = normalize(e.phone);
    return (email && eEmail === email) || (phone && ePhone === phone);
  });
}

export type ImportPlanRow =
  | { status: "valid"; rowNumber: number; data: ProspectImportRow }
  | { status: "duplicate"; rowNumber: number; data: ProspectImportRow }
  | { status: "error"; rowNumber: number; errors: string[]; raw: ProspectCsvRecord };

export function planImport(
  records: ProspectCsvRecord[],
  existing: ExistingProspectKey[],
): ImportPlanRow[] {
  return records.map((rec, idx) => {
    const rowNumber = idx + 2; // account for the header row in the source file
    const result = validateImportRecord(rec);
    if (!result.valid) {
      return { status: "error", rowNumber, errors: result.errors, raw: rec };
    }
    if (isDuplicate(result.data, existing)) {
      return { status: "duplicate", rowNumber, data: result.data };
    }
    return { status: "valid", rowNumber, data: result.data };
  });
}
