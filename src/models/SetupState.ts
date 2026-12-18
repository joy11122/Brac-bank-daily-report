import { Schema, models, model } from "mongoose";

const SetupStateSchema = new Schema({
  _id: { type: String, required: true },
  status: { type: String, enum: ["creating", "completed"], required: true },
}, { timestamps: true, versionKey: false });

export default models.SetupState || model("SetupState", SetupStateSchema);
