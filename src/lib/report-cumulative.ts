import DailyReport from "@/models/DailyReport";

/**
 * Only fields explicitly labelled cumulative are derived automatically.
 * Each total resets at the beginning of the calendar month and is isolated
 * by Member / Group ID.
 */
const CUMULATIVE_RULES = [
  { total: "previousDueCumulative", daily: "previousDueToday" },
  { total: "cumulativeAmount", daily: "todayAmount" },
  { total: "cumulativeCount", daily: "todayCount" },
] as const;

export async function recalculateMonthlyCumulative(
  memberGroupId: string,
  reportDate: Date | string,
): Promise<void> {
  const groupId = memberGroupId.trim();
  if (!groupId) return;

  const date = reportDate instanceof Date ? reportDate : new Date(reportDate + "T00:00:00.000Z");
  if (Number.isNaN(date.getTime())) throw new Error("Invalid report date for cumulative calculation.");

  const monthStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const nextMonthStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));

  const reports = await DailyReport.find({
    memberGroupId: groupId,
    reportDate: { $gte: monthStart, $lt: nextMonthStart },
  })
    .sort({ reportDate: 1, serialNumber: 1, _id: 1 })
    .select({ values: 1 })
    .lean();

  const runningTotals = new Map<string, number>(
    CUMULATIVE_RULES.map((rule) => [rule.total, 0]),
  );

  const operations = reports.map((report) => {
    const values =
      report.values && typeof report.values === "object"
        ? { ...(report.values as Record<string, unknown>) }
        : {};

    for (const rule of CUMULATIVE_RULES) {
      const rawDailyValue = values[rule.daily];
      const dailyValue =
        typeof rawDailyValue === "number" && Number.isFinite(rawDailyValue)
          ? rawDailyValue
          : 0;
      const nextTotal = (runningTotals.get(rule.total) ?? 0) + dailyValue;
      runningTotals.set(rule.total, nextTotal);
      values[rule.total] = nextTotal;
    }

    return {
      updateOne: {
        filter: { _id: report._id },
        update: { $set: { values } },
      },
    };
  });

  if (operations.length > 0) {
    await DailyReport.bulkWrite(operations, { ordered: true });
  }
}
