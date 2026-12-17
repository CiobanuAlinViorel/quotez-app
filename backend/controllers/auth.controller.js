import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/user.model.js";
import { setAuthCookie, clearAuthCookie } from "../middleware/auth.middleware.js";

const BCRYPT_ROUNDS = 12;

const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Invalid email address"));

const registerSchema = z.object({
    email: emailSchema,
    password: z.string()
        .min(8, "Password must have at least 8 characters")
        // bcrypt ignoră tot ce trece de 72 de octeți
        .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long"),
});

const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
});

// Folosit când emailul nu există, ca răspunsul să dureze la fel și să nu dezvăluie asta
const DUMMY_HASH = bcrypt.hashSync("dummy-password", BCRYPT_ROUNDS);

const toPublicUser = (user) => ({ id: user._id, email: user.email });

const parseBody = (schema, req, res) => {
    const result = schema.safeParse(req.body);
    if (result.success) return result.data;

    res.status(400).json({
        message: result.error.issues[0].message,
        errors: result.error.issues,
    });
    return null;
};

// În Express 5, erorile din funcțiile async ajung automat la errorHandler
export const register = async (req, res) => {
    const data = parseBody(registerSchema, req, res);
    if (!data) return;

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    let user;
    try {
        user = await User.create({ email: data.email, passwordHash });
    } catch (error) {
        // 11000 = emailul există deja (indexul unic din MongoDB)
        if (error.code === 11000) {
            return res.status(409).json({ message: "An account with this email already exists" });
        }
        throw error;
    }

    setAuthCookie(res, user._id);
    res.status(201).json(toPublicUser(user));
};

export const login = async (req, res) => {
    const data = parseBody(loginSchema, req, res);
    if (!data) return;

    const user = await User.findOne({ email: data.email }).select("+passwordHash");
    const passwordMatches = await bcrypt.compare(data.password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !passwordMatches) {
        return res.status(401).json({ message: "Wrong email or password" });
    }

    setAuthCookie(res, user._id);
    res.json(toPublicUser(user));
};

export const logout = (req, res) => {
    clearAuthCookie(res);
    res.json({ message: "Logged out" });
};

export const getMe = async (req, res) => {
    const user = await User.findById(req.userId);

    if (!user) {
        clearAuthCookie(res);
        return res.status(401).json({ message: "Please log in to continue" });
    }

    res.json(toPublicUser(user));
};
