import express from "express";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";
import { protect } from "../middleware/authMiddleware.js";
import File from "../models/File.js"; // ✅ new import

const router = express.Router();

// ✅ Configure multer to use Cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const ext = file.originalname.split(".").pop().toLowerCase();

    // Detect PDFs and use raw resource_type
    if (ext === "pdf") {
      return {
        folder: "healthmate_reports",
        resource_type: "raw", // ✅ ensures PDFs are delivered correctly
        allowed_formats: ["pdf"],
      };
    }

    // For images
    return {
      folder: "healthmate_reports",
      resource_type: "image",
      allowed_formats: ["jpg", "jpeg", "png"],
    };
  },
});

const upload = multer({ storage });

// ✅ POST /api/upload – Upload & Save Metadata
// router.post("/", protect, upload.single("file"), async (req, res) => {
//   try {
//     // Save file info in MongoDB
//     const fileData = await File.create({
//       user: req.user.id, // from JWT
//       fileName: req.file.originalname,
//       fileType: req.file.mimetype,
//       fileUrl: req.file.path, // Cloudinary URL
//     });

//     res.json({
//       message: "File uploaded & saved successfully!",
//       file: fileData,
//     });
//   } catch (error) {
//     console.error("Upload error:", error);
//     res.status(500).json({ message: "Error uploading file", error });
//   }
// });

router.post("/", protect, upload.single("file"), async (req, res) => {
  try {
    // Ensure the fileUrl is a viewer-compatible URL for PDFs
    let fileUrl = req.file.path;
    if (req.file.mimetype === "application/pdf") {
      // Append Cloudinary transformation to ensure PDF rendering
      fileUrl = cloudinary.url(req.file.filename, {
        resource_type: "raw",
        format: "pdf",
        flags: "attachment=false", // Prevent download prompt
      });
    }

    // Save file info in MongoDB
    const fileData = await File.create({
      user: req.user.id,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileUrl, // Store the modified URL
    });

    res.json({
      message: "File uploaded & saved successfully!",
      file: fileData,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Error uploading file", error });
  }
});

// ✅ GET /api/upload/my-files – Get all uploaded files for logged-in user
router.get("/my-files", protect, async (req, res) => {
  try {
    const files = await File.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    console.error("Fetch files error:", error);
    res.status(500).json({ message: error.message });
  }
});

// GET /api/upload/:id  -> Get single report
router.get("/:id", protect, async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user.id });
    if (!file) return res.status(404).json({ message: "Report not found" });
    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/upload/:id  -> Delete report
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
