import express from "express";
import multer from "multer";
import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const filePath = req.file.path;
    const mimeType = req.file.mimetype;
    const fileBuffer = fs.readFileSync(filePath);

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are HealthMate AI, a friendly healthcare assistant.
      Analyze the uploaded medical report and return **valid JSON only** in this structure:
      {
        summary: string,
        keyFindings: string[],
        doctorQuestions: string[],
        healthTips: string[],
        urdu: {
          summary: string,
          keyFindings: string[],
          doctorQuestions: string[],
          healthTips: string[]
        }
      }
      Do NOT include markdown formatting or extra text.
    `;

    const result = await model.generateContent([
      { inlineData: { mimeType, data: fileBuffer.toString("base64") } },
      { text: prompt },
    ]);

    fs.unlinkSync(filePath);

    let text = result.response.text().trim();
    console.log("direct", text);
    

    // 🧹 Remove code fences
    // text = text.replace(/```json/i, "").replace(/```/g, "").trim();

    let parsed;

try {
  parsed = JSON.parse(text);
} catch (err) {
  console.warn("⚠️ AI returned malformed JSON, attempting to fix…");

  // 🧹 Clean common formatting mistakes
  let fixedText = text
    .replace(/,\s*([\]}])/g, "$1") // remove trailing commas
    .replace(/\n/g, " ") // remove newlines inside arrays/objects
    .replace(/\s+/g, " ") // normalize spaces
    .trim();

  try {
    parsed = JSON.parse(fixedText);
  } catch (finalErr) {
    console.error("❌ Still invalid JSON, sending raw text back");
    return res.json({ rawText: text }); // fallback
  }
}


    // 🩺 Handle double-encoded JSON
    // if (
    //   parsed &&
    //   typeof parsed.summary === "string" &&
    //   parsed.summary.trim().startsWith("{")
    // ) {
    //   try {
    //     parsed = JSON.parse(parsed.summary);
    //   } catch (innerErr) {
    //     console.error("Inner JSON parse failed:", innerErr);
    //   }
    // }

    // ✅ Always send the response here, once
    console.log("return", parsed);
    return res.json({ aiAnalysis: parsed });
    
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    res.status(500).json({
      error: "Failed to analyze file",
      details: error.message,
    });
  }
});

export default router;


// import express from "express";
// import multer from "multer";
// import fs from "fs";
// import { GoogleGenerativeAI } from "@google/generative-ai";

// const router = express.Router();
// const upload = multer({ dest: "uploads/" });

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// router.post("/", upload.single("file"), async (req, res) => {
//   const filePath = req.file?.path;
//   if (!filePath) return res.status(400).json({ error: "No file uploaded" });

//   try {
//     const fileBuffer = fs.readFileSync(filePath);
//     const mimeType = req.file.mimetype;

//     const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

//     const prompt = `
// You are HealthMate AI, a friendly healthcare assistant.
// Analyze the uploaded medical report and return ONLY valid JSON in this structure:

// {
//   "summary": string,
//   "keyFindings": string[],
//   "doctorQuestions": string[],
//   "healthTips": string[],
//   "urdu": {
//     "summary": string,
//     "keyFindings": string[],
//     "doctorQuestions": string[],
//     "healthTips": string[]
//   }
// }

// Return only valid JSON, no markdown, no explanations, no extra text.
// `;

//     const result = await model.generateContent([
//       { inlineData: { mimeType, data: fileBuffer.toString("base64") } },
//       { text: prompt },
//     ]);

//     let text = result.response.text().trim();
//     text = text.replace(/```json/i, "").replace(/```/g, "").trim();

//     let parsed;
//     try {
//       parsed = JSON.parse(text);
//     } catch {
//       console.warn("⚠️ AI response was not valid JSON");
//       parsed = { rawText: text };
//     }

//     res.json(parsed);
//   } catch (error) {
//     console.error("Gemini Analysis Error:", error);
//     res.status(500).json({
//       error: "Failed to analyze file",
//       details: error.message,
//     });
//   } finally {
//     if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
//   }
// });

// export default router;
