import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import connectDB from "./config/db.js";
import { uploadsDir } from "./config/uploads.js";
import errorHandler from "./middleware/error.middleware.js";
import authRoutes from "./routes/auth.route.js";
import quoteRoutes from "./routes/quote.route.js";

const app = express();

// `credentials` permite trimiterea cookie-ului; browserul cere atunci o origine exactă, nu "*"
app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Serve static files from the uploads directory
// Citatele vechi din baza de date au calea /uploads/quotes/..., deci o păstrăm ca alias
app.use(['/uploads/quotes', '/uploads'], express.static(uploadsDir));

// Define routes
app.use("/api/auth", authRoutes);
app.use("/api/quotes", quoteRoutes);

app.get("/", (req, res) => {
    res.send("Server runs!");
});

// Trebuie să fie ultimul, ca să prindă erorile din toate rutele
app.use(errorHandler);

// Pornește serverul doar după ce conexiunea la MongoDB a reușit
await connectDB();

app.listen(env.port, () => {
    console.log(`Server is running on port ${env.port}`);
});
