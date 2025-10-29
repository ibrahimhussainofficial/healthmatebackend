// import mongoose from "mongoose";

// const fileSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     fileName: { type: String, required: true },
//     fileType: { type: String },
//     fileUrl: { type: String, required: true },
//     uploadedAt: { type: Date, default: Date.now },
//   },
//   { timestamps: true }
// );

// const File = mongoose.model("File", fileSchema);
// export default File;





// models/File.js
import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: { type: String, required: true },
    fileType: { type: String },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
    aiAnalysis: {
      type: {
        summary: String,
        keyFindings: [String],
        doctorQuestions: [String],
        healthTips: [String],
        urdu: {
          summary: String,
          keyFindings: [String],
          doctorQuestions: [String],
          healthTips: [String],
        },
      },
      default: null,
    },
  },
  { timestamps: true }
);

const File = mongoose.model("File", fileSchema);
export default File;