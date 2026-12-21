
import { Router } from "express";

import {
  login,
  register,
  me,
} from "../controllers/authController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Validate authentication request data
const validateAuthInput = (req, res, next) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: "Invalid request body",
    });
  }

  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address",
    });
  }

  if (
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 128
  ) {
    return res.status(400).json({
      success: false,
      message: "Password is required and must not exceed 128 characters",
    });
  }

  req.body.email = email.trim().toLowerCase();

  next();
};

// Public authentication routes
router.post("/register", validateAuthInput, register);
router.post("/login", validateAuthInput, login);

// Protected user route
router.get("/me", requireAuth, me);

export default router;

