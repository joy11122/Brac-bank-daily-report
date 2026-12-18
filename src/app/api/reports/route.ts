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
    const query = date
      ? {
          reportDate: {
            $gte: new Date(date + "T00:00:00.000Z"),
            $lt: new Date(new Date(date + "T00:00:00.000Z").getTime() + 86400000),
          },
        }
      : {};
    const reports = await DailyReport.find(query).sort({ reportDate: -1, serialNumber: 1 }).limit(500).lean();
    return NextResponse.json({ data: reports });
  } catch (error) {
    console.error("GET reports failed", error);
    return NextResponse.json({ error: "Could not load reports. Check MongoDB configuration." }, { status: 503 });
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
      reportDate,
      serialNumber: result.data.serialNumber,
      memberGroupId: result.data.memberGroupId,
      values: result.data.values,
    });

    await recalculateMonthlyCumulative(result.data.memberGroupId, reportDate);
    const savedReport = await DailyReport.findById(doc._id).lean();
    return NextResponse.json({ data: savedReport }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This serial number already exists for that date." }, { status: 409 });
    }
    console.error("POST reports failed", error);
    return NextResponse.json({ error: "Could not save report." }, { status: 503 });
  }
}
