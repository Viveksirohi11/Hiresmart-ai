
import { Router } from "express";
import {
  uploadResume,
  listResumes,
  deleteResume,
} from "../controllers/resumeController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadResume as upload } from "../middleware/uploadMiddleware.js";

const router = Router();

// Protect all resume routes
router.use(requireAuth);

// Validate uploaded resume PDF
const validateResumeFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Resume PDF is required.",
    });
  }

  const isPdfMimeType = req.file.mimetype === "application/pdf";
  const hasPdfExtension = req.file.originalname
    ?.toLowerCase()
    .endsWith(".pdf");

  if (!isPdfMimeType || !hasPdfExtension) {
    return res.status(400).json({
      success: false,
      message: "Only PDF resume files are allowed.",
    });
  }

  if (req.file.size === 0) {
    return res.status(400).json({
      success: false,
      message: "Uploaded resume file cannot be empty.",
    });
  }

  next();
};

// Resume routes
router.post("/", upload, validateResumeFile, uploadResume);
router.get("/", listResumes);
router.delete("/:id", deleteResume);

export default router;
