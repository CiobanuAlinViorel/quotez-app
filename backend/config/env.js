import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Citește mereu backend/.env, indiferent de directorul din care pornește serverul
const configDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(configDir, "../.env"), quiet: true });

const { MONGODB_URI, JWT_SECRET } = process.env;

if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Copy backend/.env.example to backend/.env and fill it in.");
}
// Cu un secret lipsă sau scurt, oricine ar putea falsifica token-uri
if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET is missing or shorter than 32 characters. See backend/.env.example.");
}

export const env = {
    port: process.env.PORT || 5000,
    mongoUri: MONGODB_URI,
    jwtSecret: JWT_SECRET,
    isProduction: process.env.NODE_ENV === "production",
    clientUrls: (process.env.CLIENT_URL || "http://localhost:5173")
        .split(",")
        .map((url) => url.trim().replace(/\/+$/, ""))
        .filter(Boolean),
};
