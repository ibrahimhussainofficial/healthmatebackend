// // import express from "express";
// // import multer from "multer";
// // import { CloudinaryStorage } from "multer-storage-cloudinary";
// // import cloudinary from "../config/cloudinary.js";
// // import { protect } from "../middleware/authMiddleware.js";
// // import File from "../models/File.js"; // ✅ new import

// // const router = express.Router();

// // // ✅ Configure multer to use Cloudinary
// // const storage = new CloudinaryStorage({
// //   cloudinary,
// //   params: async (req, file) => {
// //     const ext = file.originalname.split(".").pop().toLowerCase();

// //     // Detect PDFs and use raw resource_type
// //     if (ext === "pdf") {
// //       return {
// //         folder: "healthmate_reports",
// //         resource_type: "raw", // ✅ ensures PDFs are delivered correctly
// //         allowed_formats: ["pdf"],
// //       };
// //     }

// //     // For images
// //     return {
// //       folder: "healthmate_reports",
// //       resource_type: "image",
// //       allowed_formats: ["jpg", "jpeg", "png"],
// //     };
// //   },
// // });

// // const upload = multer({ storage });

// // // ✅ POST /api/upload – Upload & Save Metadata
// // // router.post("/", protect, upload.single("file"), async (req, res) => {
// // //   try {
// // //     // Save file info in MongoDB
// // //     const fileData = await File.create({
// // //       user: req.user.id, // from JWT
// // //       fileName: req.file.originalname,
// // //       fileType: req.file.mimetype,
// // //       fileUrl: req.file.path, // Cloudinary URL
// // //     });

// // //     res.json({
// // //       message: "File uploaded & saved successfully!",
// // //       file: fileData,
// // //     });
// // //   } catch (error) {
// // //     console.error("Upload error:", error);
// // //     res.status(500).json({ message: "Error uploading file", error });
// // //   }
// // // });

// // router.post("/", protect, upload.single("file"), async (req, res) => {
// //   try {
// //     // Ensure the fileUrl is a viewer-compatible URL for PDFs
// //     let fileUrl = req.file.path;
// //     if (req.file.mimetype === "application/pdf") {
// //       // Append Cloudinary transformation to ensure PDF rendering
// //       fileUrl = cloudinary.url(req.file.filename, {
// //         resource_type: "raw",
// //         format: "pdf",
// //         flags: "attachment=false", // Prevent download prompt
// //       });
// //     }

// //     // Save file info in MongoDB
// //     const fileData = await File.create({
// //       user: req.user.id,
// //       fileName: req.file.originalname,
// //       fileType: req.file.mimetype,
// //       fileUrl, // Store the modified URL
// //     });

// //     res.json({
// //       message: "File uploaded & saved successfully!",
// //       file: fileData,
// //     });
// //   } catch (error) {
// //     console.error("Upload error:", error);
// //     res.status(500).json({ message: "Error uploading file", error });
// //   }
// // });

// // // ✅ GET /api/upload/my-files – Get all uploaded files for logged-in user
// // router.get("/my-files", protect, async (req, res) => {
// //   try {
// //     const files = await File.find({ user: req.user.id }).sort({ createdAt: -1 });
// //     res.json(files);
// //   } catch (error) {
// //     console.error("Fetch files error:", error);
// //     res.status(500).json({ message: error.message });
// //   }
// // });

// // // GET /api/upload/:id  -> Get single report
// // router.get("/:id", protect, async (req, res) => {
// //   try {
// //     const file = await File.findOne({ _id: req.params.id, user: req.user.id });
// //     if (!file) return res.status(404).json({ message: "Report not found" });
// //     res.json(file);
// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // });

// // // DELETE /api/upload/:id  -> Delete report
// // router.delete("/:id", protect, async (req, res) => {
// //   try {
// //     const file = await File.findOneAndDelete({ _id: req.params.id, user: req.user.id });
// //     if (!file) return res.status(404).json({ message: "Report not found" });
// //     res.json({ message: "Report deleted successfully!" });
// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // });

// // export default router;



// // routes/uploadRoutes.js
// import express from "express";
// import multer from "multer";
// import { CloudinaryStorage } from "multer-storage-cloudinary";
// import cloudinary from "../config/cloudinary.js";
// import { protect } from "../middleware/authMiddleware.js";
// import File from "../models/File.js";
// import axios from "axios";
// import { createRequire } from "module";
// import fs from "fs/promises";

// const require = createRequire(import.meta.url);
// const pdfParse = require("pdf-parse");

// const router = express.Router();

// // Configure multer to use Cloudinary
// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => {
//     const ext = file.originalname.split(".").pop().toLowerCase();
//     if (ext === "pdf") {
//       return {
//         folder: "healthmate_reports",
//         resource_type: "raw",
//         allowed_formats: ["pdf"],
//       };
//     }
//     return {
//       folder: "healthmate_reports",
//       resource_type: "image",
//       allowed_formats: ["jpg", "jpeg", "png"],
//     };
//   },
// });

// const upload = multer({
//   storage,
//   limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
//   fileFilter: (req, file, cb) => {
//     const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
//     if (!allowedTypes.includes(file.mimetype)) {
//       return cb(new Error("Invalid file type. Only JPG, PNG, and PDF are allowed."));
//     }
//     cb(null, true);
//   },
// });


// router.post("/", protect, upload.single("file"), async (req, res) => {
//   try {
//     // Check if file was uploaded
//     if (!req.file) {
//       console.error("No file provided in request");
//       return res.status(400).json({ message: "No file uploaded" });
//     }

//     console.log("File received:", {
//       originalName: req.file.originalname,
//       mimetype: req.file.mimetype,
//       size: req.file.size,
//       cloudinaryPath: req.file.path,
//     });

//     let fileUrl = req.file.path;
//     let textContent = "";

//     // Extract text for PDFs
//     if (req.file.mimetype === "application/pdf") {
//       fileUrl = cloudinary.url(req.file.filename, {
//         resource_type: "raw",
//         format: "pdf",
//         flags: "attachment=false",
//       });

//       try {
//         console.log("Downloading PDF from Cloudinary:", fileUrl);
//         const response = await axios.get(fileUrl, { responseType: "arraybuffer" });
//         const pdfBuffer = Buffer.from(response.data);
//         console.log("Parsing PDF with pdf-parse...");
//         const pdfData = await pdfParse(pdfBuffer);
//         textContent = pdfData.text || "No text extracted from PDF.";
//         console.log("Extracted text length:", textContent.length);
//       } catch (pdfError) {
//         console.error("PDF parsing error:", pdfError.message);
//         textContent = `PDF parsing failed for ${req.file.originalname}.`;
//       }
//     } else if (req.file.mimetype.startsWith("image/")) {
//       textContent = `Image-based report: ${req.file.originalname}`;
//       console.log("Image file detected, using placeholder text:", textContent);
//     }

//     // Analyze with Gemini
//     if (!GEMINI_API_KEY) {
//       console.error("Gemini API key missing");
//       throw new Error("Gemini API key not configured");
//     }

//     const healthContext = `
//       You are HealthMate AI, a friendly and professional healthcare assistant analyzing a medical report. Based on the extracted text or file name "${req.file.originalname}" (text: "${textContent.slice(0, 1000)}..."), provide:
//       - A summary of the report in simple language
//       - Key findings as a list (e.g., blood pressure, cholesterol, etc.)
//       - Questions to ask a doctor based on the findings
//       - Health tips for general wellness
//       - Roman Urdu translations for all sections
      
//       Guidelines:
//       - Be empathetic and supportive
//       - Explain medical terms simply
//       - Never provide definitive diagnoses
//       - Recommend consulting a doctor for serious concerns
//       - Keep responses concise and structured exactly as:
//         {
//           summary: string,
//           keyFindings: string[],
//           doctorQuestions: string[],
//           healthTips: string[],
//           urdu: {
//             summary: string,
//             keyFindings: string[],
//             doctorQuestions: string[],
//             healthTips: string[]
//           }
//         }
//     `;

//     let aiAnalysis = null;
//     try {
//       console.log("Sending request to Gemini API...");
//       const response = await axios.post(
//         `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
//         {
//           contents: [
//             {
//               parts: [
//                 {
//                   text: healthContext,
//                 },
//               ],
//             },
//           ],
//           generationConfig: {
//             temperature: 0.7,
//             topK: 40,
//             topP: 0.95,
//             maxOutputTokens: 1024,
//           },
//         },
//         {
//           headers: { "Content-Type": "application/json" },
//         }
//       );

//       console.log("Gemini API response received:", response.data);
//       const rawResponse = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
//       if (rawResponse) {
//         try {
//           aiAnalysis = JSON.parse(rawResponse);
//           console.log("Parsed AI analysis:", aiAnalysis);
//         } catch (parseError) {
//           console.error("Failed to parse Gemini response:", parseError.message);
//           throw new Error("Invalid JSON response from Gemini");
//         }
//       } else {
//         console.error("No valid response from Gemini");
//         throw new Error("No valid response from Gemini");
//       }
//     } catch (error) {
//       console.error("Gemini API error:", error.response?.data || error.message);
      
//     }

//     // Save file info and AI analysis in MongoDB
//     console.log("Saving to MongoDB...");
//     const fileData = await File.create({
//       user: req.user.id,
//       fileName: req.file.originalname,
//       fileType: req.file.mimetype,
//       fileUrl,
//       aiAnalysis,
//     });

//     console.log("File saved to MongoDB:", fileData._id);
//     res.json({
//       message: "File uploaded & analyzed successfully!",
//       file: fileData,
//       url: fileData.fileUrl,
//     });
//   } catch (error) {
//     console.error("Upload route error:", {
//       message: error.message,
//       stack: error.stack,
//     });
//     res.status(500).json({ message: "Error uploading file", error: error.message });
//   }
// });

// // GET /api/upload/my-files – Get all uploaded files for logged-in user
// router.get("/my-files", protect, async (req, res) => {
//   try {
//     const files = await File.find({ user: req.user.id }).sort({ createdAt: -1 });
//     res.json(files);
//   } catch (error) {
//     console.error("Fetch files error:", error);
//     res.status(500).json({ message: error.message });
//   }
// });

// // GET /api/upload/:id – Get single report
// router.get("/:id", protect, async (req, res) => {
//   try {
//     const file = await File.findOne({ _id: req.params.id, user: req.user.id });
//     if (!file) return res.status(404).json({ message: "Report not found" });
//     res.json(file);
//   } catch (error) {
//     console.error("Fetch file error:", error);
//     res.status(500).json({ message: error.message });
//   }
// });

// // DELETE /api/upload/:id – Delete report
// router.delete("/:id", protect, async (req, res) => {
//   try {
//     const file = await File.findOneAndDelete({ _id: req.params.id, user: req.user.id });
//     if (!file) return res.status(404).json({ message: "Report not found" });
//     res.json({ message: "Report deleted successfully!" });
//   } catch (error) {
//     console.error("Delete file error:", error);
//     res.status(500).json({ message: error.message });
//   }
// });

// // Debug endpoint to list Gemini models
// router.get("/debug-models", async (req, res) => {
//   try {
//     const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`);
//     res.json(response.data);
//   } catch (error) {
//     console.error("Debug models error:", error.response?.data || error.message);
//     res.status(500).json({ message: "Error fetching models", error: error.message });
//   }
// });

// export default router;




// --------------------------------------------------------------------------------------------------------

// // routes/uploadRoutes.js
// import express from "express";
// import multer from "multer";
// import { CloudinaryStorage } from "multer-storage-cloudinary";
// import cloudinary from "../config/cloudinary.js";
// import { protect } from "../middleware/authMiddleware.js";
// import File from "../models/File.js";

// const router = express.Router();

// // Configure Cloudinary storage
// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => {
//     const ext = file.originalname.split(".").pop().toLowerCase();
//     if (ext === "pdf") {
//       return {
//         folder: "healthmate_reports",
//         resource_type: "raw",
//         allowed_formats: ["pdf"],
//       };
//     }
//     return {
//       folder: "healthmate_reports",
//       resource_type: "image",
//       allowed_formats: ["jpg", "jpeg", "png"],
//     };
//   },
// });

// const upload = multer({ storage });

// // ✅ POST /api/upload — Upload file + AI Analysis (no re-analysis)
// router.post("/", protect, upload.single("file"), async (req, res) => {
//   try {
//     const { aiAnalysis } = req.body;

//     if (!req.file) {
//       return res.status(400).json({ message: "No file uploaded" });
//     }

//     // Parse AI data safely
//     let parsedAnalysis = null;
//     try {
//       parsedAnalysis = aiAnalysis ? JSON.parse(aiAnalysis) : null;
//     } catch (err) {
//       console.error("Failed to parse AI analysis JSON:", err.message);
//     }

//     // Handle Cloudinary URL fix for PDFs
//     let fileUrl = req.file.path;
//     if (req.file.mimetype === "application/pdf") {
//       fileUrl = cloudinary.url(req.file.filename, {
//         resource_type: "raw",
//         format: "pdf",
//         flags: "attachment=false",
//       });
//     }

//     // Save in MongoDB
//     const fileData = await File.create({
//       user: req.user.id,
//       fileName: req.file.originalname,
//       fileType: req.file.mimetype,
//       fileUrl,
//       aiAnalysis: parsedAnalysis,
//     });

//     res.status(200).json({
//       message: "File uploaded & AI analysis saved successfully!",
//       file: fileData,
//       url: fileData.fileUrl,
//     });
//   } catch (error) {
//     console.error("Upload error:", error);
//     res.status(500).json({
//       message: "Error uploading file or saving analysis",
//       error: error.message,
//     });
//   }
// });

// // ✅ GET /api/upload/my-files — User’s uploaded reports
// router.get("/my-files", protect, async (req, res) => {
//   try {
//     const files = await File.find({ user: req.user.id }).sort({ createdAt: -1 });
//     res.json(files);
//   } catch (error) {
//     console.error("Fetch files error:", error);
//     res.status(500).json({ message: error.message });
//   }
// });

// // ✅ GET /api/upload/:id — Get single report
// router.get("/:id", protect, async (req, res) => {
//   try {
//     const file = await File.findOne({ _id: req.params.id, user: req.user.id });
//     if (!file) return res.status(404).json({ message: "Report not found" });
//     res.json(file);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // ✅ DELETE /api/upload/:id — Delete report
// router.delete("/:id", protect, async (req, res) => {
//   try {
//     const file = await File.findOneAndDelete({ _id: req.params.id, user: req.user.id });
//     if (!file) return res.status(404).json({ message: "Report not found" });
//     res.json({ message: "Report deleted successfully!" });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// export default router;

// ----------------------------------------------------------------------------------------------------


// routes/uploadRoutes.js
import express from "express";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";
import { protect } from "../middleware/authMiddleware.js";
import File from "../models/File.js";

const router = express.Router();

// ✅ FIXED: Use resource_type: "auto" for free Cloudinary plan
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder: "healthmate_reports",
      resource_type: "auto", // ✅ auto-detects PDFs, images, etc.
      allowed_formats: ["jpg", "jpeg", "png", "pdf"], // ✅ supports both
    };
  },
});

const upload = multer({ storage });

// ✅ POST /api/upload — Upload file + AI Analysis (no re-analysis)
router.post("/", protect, upload.single("file"), async (req, res) => {
  try {
    const { aiAnalysis } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Parse AI data safely
    let parsedAnalysis = null;
    try {
      parsedAnalysis = aiAnalysis ? JSON.parse(aiAnalysis) : null;
    } catch (err) {
      console.error("Failed to parse AI analysis JSON:", err.message);
    }

    // ✅ FIXED: No need for manual PDF URL transformation
    const fileUrl = req.file.path; // ✅ Cloudinary gives correct link automatically

    // Save in MongoDB
    const fileData = await File.create({
      user: req.user.id,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileUrl,
      aiAnalysis: parsedAnalysis,
    });

    res.status(200).json({
      message: "File uploaded & AI analysis saved successfully!",
      file: fileData,
      url: fileData.fileUrl,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      message: "Error uploading file or saving analysis",
      error: error.message,
    });
  }
});

// ✅ GET /api/upload/my-files — User’s uploaded reports
router.get("/my-files", protect, async (req, res) => {
  try {
    const files = await File.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    console.error("Fetch files error:", error);
    res.status(500).json({ message: error.message });
  }
});

// ✅ GET /api/upload/:id — Get single report
router.get("/:id", protect, async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user.id });
    if (!file) return res.status(404).json({ message: "Report not found" });
    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ DELETE /api/upload/:id — Delete report
router.delete("/:id", protect, async (req, res) => {
  try {
    const file = await File.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!file) return res.status(404).json({ message: "Report not found" });
    res.json({ message: "Report deleted successfully!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
