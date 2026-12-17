import multer from "multer";

// Răspunde mereu cu JSON, pentru că frontend-ul citește mesajul din `message`.
// Express recunoaște un error handler după cei 4 parametri.
const errorHandler = (error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error instanceof multer.MulterError) {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        return res.status(status).json({ message: error.message });
    }

    const status = error.status || 500;
    if (status >= 500) console.error(error);

    res.status(status).json({
        message: status >= 500 ? "Internal server error" : error.message
    });
};

export default errorHandler;
