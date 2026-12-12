
import { Router } from "express";
import {
  uploadResume,
  listResumes,
  deleteResume,
} from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadResume as upload } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(requireAuth);

// Validate uploaded resume before processing
const validateResumeFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Resume PDF is required.",
    });
  }

  if (req.file.mimetype !== "application/pdf") {
    return res.status(400).json({
      success: false,
      message: "Only PDF resumes are allowed.",
    });
  }

  next();
};

// Resume routes
router.post("/", upload, validateResumeFile, uploadResume);
router.get("/", listResumes);
router.delete("/:id", deleteResume);

export default router;
