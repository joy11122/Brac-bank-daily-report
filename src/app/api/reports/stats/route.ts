import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import DailyReport from "@/models/DailyReport";
import { requireUser } from "@/lib/require-user";

export const runtime = "nodejs";

export async function GET() {
  const access = await requireUser();
  if (access.response) return access.response;

  try {
    await connectToDatabase();
    const ownerId = access.user.id;
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const tomorrow = new Date(start);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

    const [totalReports, todayReports, monthReports, recentReports] = await Promise.all([
      DailyReport.countDocuments({ ownerId }),
      DailyReport.countDocuments({ ownerId, reportDate: { $gte: start, $lt: tomorrow } }),
      DailyReport.countDocuments({ ownerId, reportDate: { $gte: monthStart, $lt: nextMonth } }),
      DailyReport.find({ ownerId }).sort({ reportDate: -1, serialNumber: 1 }).limit(5)
        .select("reportDate serialNumber memberGroupId createdAt").lean(),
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
          createdAt: report.createdAt,
        })),
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Dashboard stats failed", error);
    return NextResponse.json({ error: "Could not load your dashboard statistics. Check MongoDB configuration." }, { status: 503 });
  }
}
