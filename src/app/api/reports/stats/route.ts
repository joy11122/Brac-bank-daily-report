import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import DailyReport from "@/models/DailyReport";

export const runtime = "nodejs";

function utcDayRange(date: Date) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

export async function GET() {
  try {
    await connectToDatabase();
    const now = new Date();
    const today = utcDayRange(now);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const [totalReports, todayReports, monthReports, recentReports] = await Promise.all([
      DailyReport.countDocuments(),
      DailyReport.countDocuments({ reportDate: { $gte: today.start, $lt: today.end } }),
      DailyReport.countDocuments({ reportDate: { $gte: monthStart, $lt: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)) } }),
      DailyReport.find().sort({ reportDate: -1, serialNumber: 1 }).limit(5).select("reportDate serialNumber memberGroupId createdAt").lean()
    ]);
    return NextResponse.json({
      data: {
        totalReports,
        todayReports,
        monthReports,
        recentReports: recentReports.map((report) => ({
          id: String(report._id),
          reportDate: report.reportDate.toISOString(),
          serialNumber: report.serialNumber,
          memberGroupId: report.memberGroupId,
          createdAt: report.createdAt
        }))
      }
    });
  } catch (error) {
    console.error("GET /api/reports/stats failed", error);
    return NextResponse.json({ error: "Could not load dashboard statistics. Check MongoDB configuration." }, { status: 503 });
  }
}
