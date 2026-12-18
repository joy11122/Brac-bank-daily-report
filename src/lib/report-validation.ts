import { REPORT_FIELDS } from "@/lib/report-fields";

export type ReportInput = {
  reportDate: string;
  serialNumber: number;
  memberGroupId: string;
  values: Record<string, string | number>;
};

function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateReport(input: unknown): { data?: ReportInput; error?: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { error: "Invalid request body." };
  const body = input as Record<string, unknown>;
  if (typeof body.reportDate !== "string" || !isRealDate(body.reportDate)) return { error: "A valid report date is required (YYYY-MM-DD)." };
  if (typeof body.serialNumber !== "number" || !Number.isSafeInteger(body.serialNumber) || body.serialNumber < 1) return { error: "Serial number must be a positive whole number." };
  if (typeof body.memberGroupId !== "string" || !body.memberGroupId.trim() || body.memberGroupId.length > 100) {
    return { error: "Member / Group ID is required (maximum 100 characters)." };
  }
  if (!body.values || typeof body.values !== "object" || Array.isArray(body.values)) return { error: "Report values are required." };
  const source = body.values as Record<string, unknown>;
  const allowedKeys = new Set(REPORT_FIELDS.map(field => field.key));
  const unknownKey = Object.keys(source).find(key => !allowedKeys.has(key));
  if (unknownKey) return { error: "Unknown report field: " + unknownKey };
  const values: Record<string, string | number> = {};
  for (const field of REPORT_FIELDS) {
    const value = source[field.key];
    if (value === undefined || value === null || value === "") continue;
    if (field.kind === "number") {
      const numberValue = typeof value === "number" ? value : Number(value);
      if (!Number.isFinite(numberValue) || numberValue < 0 || numberValue > Number.MAX_SAFE_INTEGER) {
        return { error: field.label + " must be a valid non-negative number." };
      }
      values[field.key] = numberValue;
    } else if (typeof value === "string") {
      values[field.key] = value.trim().slice(0, 300);
    } else {
      return { error: field.label + " must be text." };
    }
  }
  return {
    data: {
      reportDate: body.reportDate,
      serialNumber: body.serialNumber,
      memberGroupId: body.memberGroupId.trim(),
      values
    }
  };
}
