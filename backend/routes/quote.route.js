import express from "express";
import { getQuotes, createQuote, updateQuote, deleteQuote, getQuote } from "../controllers/quote.controller.js";
import multer from "multer";
import { requireAuth } from "../middleware/auth.middleware.js";
import { quoteImagesDir, backendUploadsDir } from "../config/uploads.js";

const quoteRoutes = express.Router();

// Extensia este aleasă de server, în funcție de tipul imaginii. Numele trimis de client
// nu este de încredere: un fișier "x.html" ar fi servit apoi ca pagină web.
// SVG lipsește intenționat, pentru că poate conține scripturi.
const IMAGE_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
};

const storage = multer.diskStorage({
    destination: quoteImagesDir,
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + "-" + uniqueSuffix + IMAGE_EXTENSIONS[file.mimetype]);
    }
});

const fileFilter = (req, file, cb) => {
    if (Object.hasOwn(IMAGE_EXTENSIONS, file.mimetype)) {
        cb(null, true);
    } else {
        const error = new Error("Please upload a JPG, PNG, WEBP or GIF image");
        error.status = 400;
        cb(error);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5 // 5 MB
    },
    fileFilter: fileFilter
});

// GET a file from backend/uploads
quoteRoutes.get("/files/:filename", (req, res) => {
    // `root` împiedică ieșirea din director prin "../"
    res.sendFile(req.params.filename, { root: backendUploadsDir });
});

// GET all quotes
quoteRoutes.get("/", getQuotes);

// requireAuth rulează înaintea lui multer, ca vizitatorii neautentificați să nu poată scrie pe disc
// POST a new quote
quoteRoutes.post("/", requireAuth, upload.single("authorImage"), createQuote);

// PUT update a quote
quoteRoutes.put("/:id", requireAuth, upload.single("authorImage"), updateQuote);

// DELETE a quote
quoteRoutes.delete("/:id", requireAuth, deleteQuote);

// GET a single quote by ID
quoteRoutes.get("/:id", getQuote);

export default quoteRoutes;
