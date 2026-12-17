import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// În modulele ES nu există __dirname, așa că îl derivăm din import.meta.url.
// Căile nu mai depind de directorul din care este pornit serverul.
const configDir = path.dirname(fileURLToPath(import.meta.url));

export const uploadsRoot = path.resolve(configDir, "../../uploads");
export const quoteImagesDir = path.join(uploadsRoot, "quotes");
export const backendUploadsDir = path.resolve(configDir, "../uploads");

const DEFAULT_IMAGE = "default.jpg";

fs.mkdirSync(quoteImagesDir, { recursive: true });

// Șterge de pe disc imaginea unui citat; imaginea implicită este păstrată
export const removeQuoteImage = async (image) => {
    if (!image) return;

    const filename = path.basename(image);
    if (filename === DEFAULT_IMAGE) return;

    try {
        await fs.promises.unlink(path.join(quoteImagesDir, filename));
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Eroare la ștergerea imaginii:", error.message);
        }
    }
};
