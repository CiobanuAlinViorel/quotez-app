// quote.controller.js - ajustat pentru a folosi câmpul 'image'
import Quote from '../models/quote.model.js';
import mongoose from 'mongoose';
import { z } from 'zod';
import { removeQuoteImage } from '../config/uploads.js';

// trim() rulează înainte de min(), deci un text format doar din spații este respins
const quoteSchema = z.object({
    quote: z.string({
        error: "Quote text is required"
    }).trim().min(5, "Quote cannot be less than 5 characters"),
    author: z.string({
        error: "Author is required"
    }).trim().min(2, "Author cannot have less than 2 characters")
});

// Multer salvează fișierul înaintea validării, așa că la eșec trebuie șters
const discardUpload = (req) => removeQuoteImage(req.file?.filename);

// Un citat poate fi modificat doar de cel care l-a creat.
// Citatele vechi, fără proprietar, pot fi modificate de orice utilizator autentificat.
const canModify = (quote, userId) => !quote.user || quote.user.equals(userId);

//middleware functions
const validateRequest = (schema) => async (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        await discardUpload(req);
        return res.status(400).json({
            message: "Validation failed",
            errors: result.error.issues
        });
    }

    req.body = result.data;
    next();
};

const validateId = async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        await discardUpload(req);
        return res.status(400).json({ message: "Invalid quote ID format" });
    }
    next();
};

export const getQuotes = async (req, res) => {
    try {
        const quotes = await Quote.find({});
        res.status(200).json(quotes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createQuote = [
    validateRequest(quoteSchema),
    async (req, res) => {
        try {
            const { quote, author } = req.body;

            const savedQuote = await Quote.create({
                quote,
                author,
                user: req.userId,
                image: req.file ? `/uploads/quotes/${req.file.filename}` : null
            });

            res.status(201).json(savedQuote);
        } catch (error) {
            console.error("Eroare la creare citat:", error);
            await discardUpload(req);
            res.status(500).json({ message: error.message });
        }
    }
];

export const updateQuote = [
    validateId,
    validateRequest(quoteSchema.partial()),
    async (req, res) => {
        try {
            const quote = await Quote.findById(req.params.id);

            if (!quote) {
                await discardUpload(req);
                return res.status(404).json({ message: "Quote not found" });
            }

            if (!canModify(quote, req.userId)) {
                await discardUpload(req);
                return res.status(403).json({ message: "You can only edit your own quotes" });
            }

            const previousImage = quote.image;
            quote.set(req.body);
            if (req.file) {
                quote.image = `/uploads/quotes/${req.file.filename}`;
            }

            const updatedQuote = await quote.save();

            // Imaginea veche se șterge doar după ce salvarea a reușit
            if (req.file) await removeQuoteImage(previousImage);

            res.json(updatedQuote);
        } catch (error) {
            console.error("Eroare la actualizare citat:", error);
            await discardUpload(req);
            res.status(500).json({ message: error.message });
        }
    }
];

export const deleteQuote = [
    validateId,
    async (req, res) => {
        try {
            const quote = await Quote.findById(req.params.id);

            if (!quote) {
                return res.status(404).json({ message: "Quote not found" });
            }

            if (!canModify(quote, req.userId)) {
                return res.status(403).json({ message: "You can only delete your own quotes" });
            }

            await quote.deleteOne();
            await removeQuoteImage(quote.image);
            res.json({ message: 'Quote deleted successfully.' });
        } catch (error) {
            console.error('Eroare la ștergere:', error);
            res.status(500).json({ message: error.message });
        }
    }
];

export const getQuote = [
    validateId,
    async (req, res) => {
        try {
            const quote = await Quote.findById(req.params.id);

            if (!quote) {
                return res.status(404).json({ message: "Quote not found" });
            }

            res.json(quote);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
];
