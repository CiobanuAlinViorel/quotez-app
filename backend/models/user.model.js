import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    // select: false - hash-ul nu este returnat decât dacă este cerut explicit
    passwordHash: {
        type: String,
        required: true,
        select: false,
    },
}, {
    timestamps: true,
});

const User = mongoose.model("User", userSchema);

export default User;
