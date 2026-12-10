
import { Router } from "express";
import mongoose from "mongoose";

import {
  createAnalysis,
  history,
  getAnalysis,
  deleteAnalysis,
} from "../controllers/analysisController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Protect all analysis routes
router.use(requireAuth);

// Validate MongoDB document IDs
const validateAnalysisId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid analysis ID",
    });
  }

  next();
};

// Create a new resume analysis
router.post("/analyze", createAnalysis);

// Get user's analysis history
router.get("/history", history);

// Get a specific analysis
router.get("/:id", validateAnalysisId, getAnalysis);

// Delete a specific analysis
router.delete("/:id", validateAnalysisId, deleteAnalysis);

export default router;
