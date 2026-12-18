import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import DailyReport from "@/models/DailyReport";
export const runtime = "nodejs";
export async function DELETE(_request: Request, context: { params: Promise<{id:string}> }) {
  const { id } = await context.params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({error:"Invalid report ID."},{status:400});
  try {
    await connectToDatabase();
    const deleted = await DailyReport.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({error:"Report not found."},{status:404});
    return NextResponse.json({success:true});
  } catch (error) {
    console.error("DELETE /api/reports failed", error);
    return NextResponse.json({error:"Could not delete report."},{status:503});
  }
}
