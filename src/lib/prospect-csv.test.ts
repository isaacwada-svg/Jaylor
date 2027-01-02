import { describe, expect, it } from "vitest";
import {
  parseCsv,
  rowsToCsv,
  prospectsToCsv,
  csvRowsToRecords,
  validateImportRecord,
  isDuplicate,
  planImport,
  type ProspectCsvRecord,
} from "./prospect-csv";

function blankRecord(overrides: Partial<ProspectCsvRecord> = {}): ProspectCsvRecord {
  return {
    business_name: "",
    contact_name: "",
    email: "",
    phone: "",
    business_type: "",
    business_size: "",
    location: "",
    current_tools: "",
    acquisition_channel: "",
    stage: "",
    notes: "",
    ...overrides,
  };
}

describe("parseCsv", () => {
  it("parses a simple unquoted CSV", () => {
    const rows = parseCsv("a,b,c\n1,2,3\n");
    expect(rows).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
  });

  it("handles quoted fields with embedded commas", () => {
    const rows = parseCsv('name,note\n"Doe, Jane","hello world"\n');
    expect(rows).toEqual([
      ["name", "note"],
      ["Doe, Jane", "hello world"],
    ]);
  });

  it("handles doubled-quote escaping inside quoted fields", () => {
    const rows = parseCsv('name\n"She said ""hi"""\n');
    expect(rows).toEqual([["name"], ['She said "hi"']]);
  });

  it("handles embedded newlines inside quoted fields", () => {
    const rows = parseCsv('name,note\n"Acme","line1\nline2"\n');
    expect(rows).toEqual([
      ["name", "note"],
      ["Acme", "line1\nline2"],
    ]);
  });

  it("handles CRLF line endings", () => {
    const rows = parseCsv("a,b\r\n1,2\r\n");
    expect(rows).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("handles a file with no trailing newline", () => {
    const rows = parseCsv("a,b\n1,2");
    expect(rows).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("ignores genuinely blank trailing lines", () => {
    const rows = parseCsv("a,b\n1,2\n\n\n");
    expect(rows).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("round-trips through rowsToCsv for fields needing escaping", () => {
    const original = [
      ["name", "note"],
      ['Jane "JJ" Doe', "has, a comma\nand a newline"],
    ];
    const csv = rowsToCsv(original);
    expect(parseCsv(csv)).toEqual(original);
  });
});

describe("prospectsToCsv", () => {
  it("emits the canonical header row and fills missing fields blank", () => {
    const csv = prospectsToCsv([{ business_name: "Acme Tailors", email: "a@b.com" }]);
    const rows = parseCsv(csv);
    expect(rows[0]).toEqual([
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
    ]);
    expect(rows[1]![0]).toBe("Acme Tailors");
    expect(rows[1]![2]).toBe("a@b.com");
    expect(rows[1]![1]).toBe("");
  });
});

describe("csvRowsToRecords", () => {
  it("maps header-matched columns case-insensitively regardless of column order", () => {
    const rows = parseCsv("Email,Business_Name\na@b.com,Acme\n");
    const { records, missingRequiredHeader, unknownHeaders } = csvRowsToRecords(rows);
    expect(missingRequiredHeader).toBe(false);
    expect(unknownHeaders).toEqual([]);
    expect(records).toHaveLength(1);
    expect(records[0]!.business_name).toBe("Acme");
    expect(records[0]!.email).toBe("a@b.com");
  });

  it("flags a missing business_name column", () => {
    const rows = parseCsv("email,phone\na@b.com,123\n");
    const { missingRequiredHeader } = csvRowsToRecords(rows);
    expect(missingRequiredHeader).toBe(true);
  });

  it("flags unknown columns without dropping known ones", () => {
    const rows = parseCsv("business_name,favorite_color\nAcme,blue\n");
    const { records, unknownHeaders } = csvRowsToRecords(rows);
    expect(unknownHeaders).toEqual(["favorite_color"]);
    expect(records[0]!.business_name).toBe("Acme");
  });

  it("returns an empty result and missingRequiredHeader for a fully empty file", () => {
    const { records, missingRequiredHeader } = csvRowsToRecords([]);
    expect(records).toEqual([]);
    expect(missingRequiredHeader).toBe(true);
  });
});

describe("validateImportRecord", () => {
  it("requires business_name", () => {
    const result = validateImportRecord(blankRecord());
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors).toContain("business_name is required");
  });

  it("accepts a minimal valid row and defaults stage to identified", () => {
    const result = validateImportRecord(blankRecord({ business_name: "Acme Tailors" }));
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.stage).toBe("identified");
      expect(result.data.email).toBeNull();
    }
  });

  it("rejects an invalid email", () => {
    const result = validateImportRecord(
      blankRecord({ business_name: "Acme", email: "not-an-email" }),
    );
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.some((e) => e.includes("invalid email"))).toBe(true);
  });

  it("accepts a valid email", () => {
    const result = validateImportRecord(
      blankRecord({ business_name: "Acme", email: "tailor@example.com" }),
    );
    expect(result.valid).toBe(true);
  });

  it("rejects an invalid stage value", () => {
    const result = validateImportRecord(
      blankRecord({ business_name: "Acme", stage: "not-a-real-stage" }),
    );
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.some((e) => e.includes("invalid stage"))).toBe(true);
  });

  it("accepts a valid stage value case-insensitively", () => {
    const result = validateImportRecord(blankRecord({ business_name: "Acme", stage: "CONTACTED" }));
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.data.stage).toBe("contacted");
  });

  it("treats blank optional fields as null, not empty string", () => {
    const result = validateImportRecord(blankRecord({ business_name: "Acme", phone: "   " }));
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.data.phone).toBeNull();
  });
});

describe("isDuplicate", () => {
  const base = {
    business_name: "Acme",
    contact_name: null,
    business_type: null,
    business_size: null,
    location: null,
    current_tools: null,
    acquisition_channel: null,
    stage: "identified" as const,
    notes: null,
  };

  it("matches on email case-insensitively", () => {
    const row = { ...base, email: "Tailor@Example.com", phone: null };
    expect(isDuplicate(row, [{ email: "tailor@example.com", phone: null }])).toBe(true);
  });

  it("matches on phone", () => {
    const row = { ...base, email: null, phone: "08012345678" };
    expect(isDuplicate(row, [{ email: null, phone: "08012345678" }])).toBe(true);
  });

  it("does not match when neither email nor phone overlap", () => {
    const row = { ...base, email: "new@example.com", phone: "08000000000" };
    expect(isDuplicate(row, [{ email: "old@example.com", phone: "08011111111" }])).toBe(false);
  });

  it("never flags a row with no email or phone as a duplicate", () => {
    const row = { ...base, email: null, phone: null };
    expect(isDuplicate(row, [{ email: null, phone: null }])).toBe(false);
  });
});

describe("planImport", () => {
  it("categorizes rows as valid, duplicate, or error and preserves 1-based + header row numbering", () => {
    const records: ProspectCsvRecord[] = [
      blankRecord({ business_name: "Valid Co" }),
      blankRecord({ business_name: "", email: "bad" }),
      blankRecord({ business_name: "Dup Co", email: "dup@example.com" }),
    ];
    const plan = planImport(records, [{ email: "dup@example.com", phone: null }]);

    expect(plan[0]).toMatchObject({ status: "valid", rowNumber: 2 });
    expect(plan[1]!.status).toBe("error");
    expect(plan[1]!.rowNumber).toBe(3);
    expect(plan[2]).toMatchObject({ status: "duplicate", rowNumber: 4 });
  });
});
