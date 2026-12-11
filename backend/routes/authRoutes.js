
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
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address",
    });
  }

  if (
    typeof password !== "string" ||
    password.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Password is required",
    });
  }

  next();
};

// Public authentication routes
router.post("/register", validateAuthInput, register);
router.post("/login", validateAuthInput, login);

// Protected user route
router.get("/me", requireAuth, me);

export default router;
