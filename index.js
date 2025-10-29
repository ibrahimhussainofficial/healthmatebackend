import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import vitalsRoutes from "./routes/vitalsRoutes.js";
import analyzeReportRoute from "./routes/analyzeReport.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/vitals", vitalsRoutes);
app.use("/api/analyze-report", analyzeReportRoute);


app.get("/", (req, res) => {
  res.send("HealthMate API is running 🚀");
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
