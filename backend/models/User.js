const mongoose = require("mongoose");

// User model — one of only two collections in this app ("users").
// Passwords and signup OTPs are stored bcrypt-hashed, never in plain text.
// OTP verification fields live on the user document itself, so no
// third collection is needed.
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    // Email OTP verification. Default true so accounts created before this
    // feature (and the seeded demo users) keep working; signup explicitly
    // creates new users with isVerified: false until the OTP is confirmed.
    isVerified: { type: Boolean, default: true },
    otpHash: { type: String, default: null }, // bcrypt hash of the 6-digit OTP
    otpExpiresAt: { type: Date, default: null }, // OTP valid for ~10 minutes
    otpAttempts: { type: Number, default: 0 }, // wrong tries for current OTP
    otpLastSentAt: { type: Date, default: null }, // for resend cooldown
  },
  { timestamps: true } // adds createdAt / updatedAt
);

module.exports = mongoose.model("User", userSchema);
