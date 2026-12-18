import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { recalculateMonthlyCumulative } from "@/lib/report-cumulative";
import { validateReport } from "@/lib/report-validation";
import { requireUser } from "@/lib/require-user";
import DailyReport from "@/models/DailyReport";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const access = await requireUser();
  if (access.response) return access.response;

  try {
    await connectToDatabase();
    const date = request.nextUrl.searchParams.get("date");
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Date must use YYYY-MM-DD format." }, { status: 400 });
    }
    const query: Record<string, unknown> = { ownerId: access.user.id };
    if (date) {
      query.reportDate = {
        $gte: new Date(date + "T00:00:00.000Z"),
        $lt: new Date(new Date(date + "T00:00:00.000Z").getTime() + 86400000),
      };
    }
    const reports = await DailyReport.find(query).sort({ reportDate: -1, serialNumber: 1 }).limit(500).lean();
    return NextResponse.json({ data: reports }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("GET reports failed", error);
    return NextResponse.json({ error: "Could not load your reports. Check MongoDB configuration." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const access = await requireUser();
  if (access.response) return access.response;

  try {
    const result = validateReport(await request.json());
    if (!result.data) return NextResponse.json({ error: result.error }, { status: 400 });

    await connectToDatabase();
    const reportDate = new Date(result.data.reportDate + "T00:00:00.000Z");
    const doc = await DailyReport.create({
      ownerId: access.user.id,
      reportDate,
      serialNumber: result.data.serialNumber,
      memberGroupId: result.data.memberGroupId,
      values: result.data.values,
    });

    await recalculateMonthlyCumulative(access.user.id, result.data.memberGroupId, reportDate);
    const savedReport = await DailyReport.findOne({ _id: doc._id, ownerId: access.user.id }).lean();
    return NextResponse.json({ data: savedReport }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This serial number already exists for that date in your account." }, { status: 409 });
    }
    console.error("POST reports failed", error);
    return NextResponse.json({ error: "Could not save report." }, { status: 503 });
  }
}
