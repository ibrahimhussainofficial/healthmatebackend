import mongoose from "mongoose";

const vitalsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: { type: Date, default: Date.now },
    bp: { type: String },          // e.g., "120/80"
    sugar: { type: Number },       // e.g., 95
    weight: { type: Number },      // e.g., 70
    notes: { type: String },
  },
  { timestamps: true }
);

const Vitals = mongoose.model("Vitals", vitalsSchema);
export default Vitals;
