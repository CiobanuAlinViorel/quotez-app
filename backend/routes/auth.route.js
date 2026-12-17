import express from "express";
import { rateLimit } from "express-rate-limit";
import { register, login, logout, getMe } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const authRoutes = express.Router();

// Limitează încercările de ghicire a parolei: 20 de cereri eșuate la 15 minute pe IP
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again later." },
});

authRoutes.post("/register", authLimiter, register);
authRoutes.post("/login", authLimiter, login);
authRoutes.post("/logout", logout);
authRoutes.get("/me", requireAuth, getMe);

export default authRoutes;
