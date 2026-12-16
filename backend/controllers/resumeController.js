
import Resume from "../models/Resume.js";
import {
  extractPdfText,
  extractSimpleSkills
} from "../services/pdfService.js";

export async function uploadResume(req, res, next) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please choose a PDF resume to upload."
      });
    }

    const isPdf =
      req.file.mimetype === "application/pdf" &&
      req.file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return res.status(400).json({
        message: "Only PDF files are allowed."
      });
    }

    if (!req.file.buffer || req.file.buffer.length === 0) {
      return res.status(400).json({
        message: "Uploaded file is empty or invalid."
      });
    }

    const text = await extractPdfText(req.file.buffer);

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Could not extract text from this PDF."
      });
    }

    const fileName = req.file.originalname
      .replace(/[^\w.-]/g, "_")
      .slice(0, 180);

    const resume = await Resume.create({
      userId: req.userId,
      fileName,
      extractedText: text,
      skills: extractSimpleSkills(text)
    });

    return res.status(201).json({
      message: "Resume uploaded successfully.",
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        skills: resume.skills,
        createdAt: resume.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function listResumes(req, res, next) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const resumes = await Resume.find({
      userId: req.userId
    })
      .select("fileName skills createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      count: resumes.length,
      resumes
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteResume(req, res, next) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Authentication required."
      });
    }

    const { id } = req.params;

    if (!id || !/^[a-f\d]{24}$/i.test(id)) {
      return res.status(400).json({
        message: "Invalid resume ID."
      });
    }

    const resume = await Resume.findOneAndDelete({
      _id: id,
      userId: req.userId
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found."
      });
    }

    return res.status(200).json({
      message: "Resume deleted successfully."
    });
  } catch (err) {
    next(err);
  }
}
