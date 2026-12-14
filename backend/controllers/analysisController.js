

import Resume from "../models/Resume.js";
import Analysis from "../models/Analysis.js";
import { analyzeWithGemini } from "../services/aiService.js";

export async function createAnalysis(req, res, next) {
  try {
    const resumeId = String(req.body.resumeId || "").trim();
    const jobTitle = String(req.body.jobTitle || "").trim();
    const jobDescription = String(req.body.jobDescription || "").trim();

    // Validate required fields
    if (!resumeId || !jobTitle || !jobDescription) {
      return res.status(400).json({
        message: "Resume ID, job title and job description are required."
      });
    }

    // Validate input lengths
    if (jobTitle.length < 2 || jobTitle.length > 120) {
      return res.status(400).json({
        message: "Job title must be between 2 and 120 characters."
      });
    }

    if (jobDescription.length < 50 || jobDescription.length > 10000) {
      return res.status(400).json({
        message: "Job description must be between 50 and 10000 characters."
      });
    }

    // Find resume belonging to the logged-in user
    const resume = await Resume.findOne({
      _id: resumeId,
      userId: req.userId
    }).select("+extractedText");

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found."
      });
    }

    // Ensure extracted resume text is available
    if (!resume.extractedText || !resume.extractedText.trim()) {
      return res.status(422).json({
        message: "Resume text is unavailable. Please upload your resume again."
      });
    }

    // Generate AI analysis
    const result = await analyzeWithGemini({
      resumeText: resume.extractedText,
      jobTitle,
      jobDescription
    });

    // Save analysis for the logged-in user
    const analysis = await Analysis.create({
      userId: req.userId,
      resumeId: resume.id,
      jobTitle,
      jobDescription,
      ...result
    });

    return res.status(201).json({ analysis });

  } catch (err) {
    next(err);
  }
}

export async function history(req, res, next) {
  try {
    const analyses = await Analysis.find({
      userId: req.userId
    })
      .select("jobTitle matchScore matchedSkills missingSkills createdAt")
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({ analyses });

  } catch (err) {
    next(err);
  }
}

export async function getAnalysis(req, res, next) {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis not found."
      });
    }

    return res.status(200).json({ analysis });

  } catch (err) {
    next(err);
  }
}

export async function deleteAnalysis(req, res, next) {
  try {
    const analysis = await Analysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!analysis) {
      return res.status(404).json({
        message: "Analysis not found."
      });
    }

    return res.status(200).json({
      message: "Analysis deleted successfully."
    });

  } catch (err) {
    next(err);
  }
}
