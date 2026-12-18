import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import DailyReport from "@/models/DailyReport";
import { validateReport } from "@/lib/report-validation";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
  try {
    const body: unknown = await request.json();
    const parsed = validateReport(body);
    if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });
    await connectToDatabase();
    const updated = await DailyReport.findByIdAndUpdate(id, {
      reportDate: new Date(parsed.data.reportDate + "T00:00:00.000Z"),
      serialNumber: parsed.data.serialNumber,
      memberGroupId: parsed.data.memberGroupId,
      values: parsed.data.values
    }, { new: true, runValidators: true });
    if (!updated) return NextResponse.json({ error: "Report not found." }, { status: 404 });
    return NextResponse.json({ data: updated });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This serial number already exists for that date." }, { status: 409 });
    }
    console.error("PATCH /api/reports failed", error);
    return NextResponse.json({ error: "Could not update report." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
  try {
    await connectToDatabase();
    const deleted = await DailyReport.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ error: "Report not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/reports failed", error);
    return NextResponse.json({ error: "Could not delete report." }, { status: 503 });
  }
}
