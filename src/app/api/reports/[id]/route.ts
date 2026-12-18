import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { recalculateMonthlyCumulative } from "@/lib/report-cumulative";
import { validateReport } from "@/lib/report-validation";
import { requireUser } from "@/lib/require-user";
import DailyReport from "@/models/DailyReport";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const access = await requireUser();
  if (access.response) return access.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });

  try {
    const parsed = validateReport(await request.json());
    if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });

    await connectToDatabase();
    const previous = await DailyReport.findOne({ _id: id, ownerId: access.user.id })
      .select("memberGroupId reportDate").lean() as { memberGroupId: string; reportDate: Date } | null;
    if (!previous) return NextResponse.json({ error: "Report not found." }, { status: 404 });

    const nextDate = new Date(parsed.data.reportDate + "T00:00:00.000Z");
    const updated = await DailyReport.findOneAndUpdate(
      { _id: id, ownerId: access.user.id },
      {
        reportDate: nextDate,
        serialNumber: parsed.data.serialNumber,
        memberGroupId: parsed.data.memberGroupId,
        values: parsed.data.values,
      },
      { new: true, runValidators: true },
    );
    if (!updated) return NextResponse.json({ error: "Report not found." }, { status: 404 });

    await recalculateMonthlyCumulative(access.user.id, previous.memberGroupId, previous.reportDate);
    if (previous.memberGroupId !== parsed.data.memberGroupId ||
      previous.reportDate.toISOString().slice(0, 7) !== parsed.data.reportDate.slice(0, 7)) {
      await recalculateMonthlyCumulative(access.user.id, parsed.data.memberGroupId, nextDate);
    }

    const savedReport = await DailyReport.findOne({ _id: id, ownerId: access.user.id }).lean();
    return NextResponse.json({ data: savedReport }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This serial number already exists for that date in your account." }, { status: 409 });
    }
    console.error("PATCH report failed", error);
    return NextResponse.json({ error: "Could not update report." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const access = await requireUser();
  if (access.response) return access.response;

  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });

  try {
    await connectToDatabase();
    const existing = await DailyReport.findOne({ _id: id, ownerId: access.user.id })
      .select("memberGroupId reportDate").lean() as { memberGroupId: string; reportDate: Date } | null;
    if (!existing) return NextResponse.json({ error: "Report not found." }, { status: 404 });

    await DailyReport.deleteOne({ _id: id, ownerId: access.user.id });
    await recalculateMonthlyCumulative(access.user.id, existing.memberGroupId, existing.reportDate);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE report failed", error);
    return NextResponse.json({ error: "Could not delete report." }, { status: 503 });
  }
}
