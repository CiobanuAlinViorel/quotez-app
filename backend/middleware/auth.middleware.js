import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const AUTH_COOKIE = "token";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 zile

const cookieOptions = {
    httpOnly: true, // JavaScript-ul din pagină nu poate citi token-ul
    sameSite: "lax", // cookie-ul nu este trimis la POST/PUT/DELETE de pe alte site-uri (CSRF)
    secure: env.isProduction, // doar prin HTTPS în producție
    path: "/",
};

export const setAuthCookie = (res, userId) => {
    const token = jwt.sign({}, env.jwtSecret, {
        algorithm: "HS256",
        subject: String(userId),
        expiresIn: MAX_AGE_SECONDS,
    });
    res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE_SECONDS * 1000 });
};

export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, cookieOptions);

// Verifică token-ul din cookie și pune id-ul utilizatorului în req.userId
export const requireAuth = (req, res, next) => {
    try {
        const payload = jwt.verify(req.cookies[AUTH_COOKIE], env.jwtSecret, { algorithms: ["HS256"] });
        req.userId = payload.sub;
    } catch {
        return res.status(401).json({ message: "Please log in to continue" });
    }
    next();
};
