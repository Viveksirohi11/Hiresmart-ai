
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

// Handle errors from asynchronous controllers
const asyncHandler = (handler) => {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};

// Protect all analysis routes
router.use(requireAuth);

// Validate MongoDB document IDs
const validateAnalysisId = (req, res, next) => {
  const { id } = req.params;

  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid analysis ID",
    });
  }

  next();
};

// Create a new resume analysis
router.post("/analyze", asyncHandler(createAnalysis));

// Get user's analysis history
router.get("/history", asyncHandler(history));

// Get a specific analysis
router.get(
  "/:id",
  validateAnalysisId,
  asyncHandler(getAnalysis)
);

// Delete a specific analysis
router.delete(
  "/:id",
  validateAnalysisId,
  asyncHandler(deleteAnalysis)
);

export default router;

