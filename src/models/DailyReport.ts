import mongoose, { Schema, models, model } from "mongoose";
const DailyReportSchema = new Schema({
  reportDate: { type: Date, required: true, index: true },
  serialNumber: { type: Number, required: true, min: 1 },
  memberGroupId: { type: String, trim: true, default: "" },
  values: { type: Schema.Types.Mixed, required: true, default: {} },
}, { timestamps: true, versionKey: false });
DailyReportSchema.index({ reportDate: 1, serialNumber: 1 }, { unique: true });
export type DailyReportDocument = mongoose.InferSchemaType<typeof DailyReportSchema>;
const DailyReport = models.DailyReport || model("DailyReport", DailyReportSchema);
export default DailyReport;
