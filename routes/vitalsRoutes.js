import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Vitals from "../models/Vitals.js";

const router = express.Router();

// ✅ Add new vitals
router.post("/", protect, async (req, res) => {
  try {
    const { bp, sugar, weight, notes } = req.body;
    const vitals = await Vitals.create({
      user: req.user.id,
      bp,
      sugar,
      weight,
      notes,
    });
    res.json({ message: "Vitals added successfully!", vitals });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Get all vitals for the logged-in user
router.get("/my-vitals", protect, async (req, res) => {
  try {
    const vitals = await Vitals.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(vitals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
