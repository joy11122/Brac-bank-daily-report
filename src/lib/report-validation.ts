import { REPORT_FIELDS } from "@/lib/report-fields";
export type ReportInput = { reportDate: string; serialNumber: number; memberGroupId: string; values: Record<string, string | number> };
export function validateReport(input: unknown): { data?: ReportInput; error?: string } {
  if (!input || typeof input !== "object") return { error: "Invalid request body." };
  const body = input as Record<string, unknown>;
  if (typeof body.reportDate !== "string" || Number.isNaN(Date.parse(body.reportDate))) return { error: "A valid report date is required." };
  if (typeof body.serialNumber !== "number" || !Number.isInteger(body.serialNumber) || body.serialNumber < 1) return { error: "Serial number must be a positive whole number." };
  if (typeof body.memberGroupId !== "string") return { error: "Member/group ID must be text." };
  if (!body.values || typeof body.values !== "object" || Array.isArray(body.values)) return { error: "Report values are required." };
  const source = body.values as Record<string, unknown>;
  const values: Record<string, string | number> = {};
  for (const field of REPORT_FIELDS) {
    if (["reportDate","serialNumber","memberGroupId"].includes(field.key)) continue;
    const value = source[field.key];
    if (value === undefined || value === null || value === "") continue;
    if (field.kind === "number") {
      const n = typeof value === "number" ? value : Number(value);
      if (!Number.isFinite(n) || n < 0) return { error: field.label + " must be a valid non-negative number." };
      values[field.key] = n;
    } else if (typeof value === "string") values[field.key] = value.trim().slice(0, 300);
    else return { error: field.label + " must be text." };
  }
  return { data: { reportDate: body.reportDate, serialNumber: body.serialNumber, memberGroupId: body.memberGroupId.trim().slice(0,100), values } };
}
