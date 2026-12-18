import mongoose, { Schema, models, model } from "mongoose";

const DailyReportSchema = new Schema({
  ownerId: { type: String, required: true, index: true },
  reportDate: { type: Date, required: true, index: true },
  serialNumber: { type: Number, required: true, min: 1 },
  memberGroupId: { type: String, trim: true, default: "" },
  values: { type: Schema.Types.Mixed, required: true, default: {} },
}, { timestamps: true, versionKey: false });

DailyReportSchema.index({ ownerId: 1, reportDate: 1, serialNumber: 1 }, { unique: true });

export type DailyReportDocument = mongoose.InferSchemaType<typeof DailyReportSchema>;
const DailyReport = models.DailyReport || model("DailyReport", DailyReportSchema);
export default DailyReport;
