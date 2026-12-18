import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import DailyReport from "@/models/DailyReport";
import { validateReport } from "@/lib/report-validation";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const date = request.nextUrl.searchParams.get("date");
    if (date && !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Date must use YYYY-MM-DD format." }, { status: 400 });
    }
    const query = date
      ? { reportDate: { $gte: new Date(date + "T00:00:00.000Z"), $lt: new Date(new Date(date + "T00:00:00.000Z").getTime() + 86400000) } }
      : {};
    const reports = await DailyReport.find(query).sort({ reportDate: -1, serialNumber: 1 }).limit(500).lean();
    return NextResponse.json({ data: reports });
  } catch (error) {
    console.error("GET /api/reports failed", error);
    return NextResponse.json({ error: "Could not load reports. Check MongoDB configuration." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const result = validateReport(await request.json());
    if (!result.data) return NextResponse.json({ error: result.error }, { status: 400 });
    await connectToDatabase();
    const doc = await DailyReport.create({
      reportDate: new Date(result.data.reportDate + "T00:00:00.000Z"),
      serialNumber: result.data.serialNumber,
      memberGroupId: result.data.memberGroupId,
      values: result.data.values
    });
    return NextResponse.json({ data: doc }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This serial number already exists for that date." }, { status: 409 });
    }
    console.error("POST /api/reports failed", error);
    return NextResponse.json({ error: "Could not save report. Check MongoDB configuration." }, { status: 503 });
  }
}
