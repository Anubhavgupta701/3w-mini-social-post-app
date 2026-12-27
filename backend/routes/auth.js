const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { sendOtpEmail } = require("../utils/mailer");

const router = express.Router();

const OTP_TTL_MS = 10 * 60 * 1000; // OTP valid for 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // min gap between OTP emails
const OTP_MAX_ATTEMPTS = 5; // wrong tries before the OTP is invalidated

// Helper: sign a JWT that carries the user's id, username and email.
function signToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function publicUser(user) {
  return { id: user._id, username: user.username, email: user.email };
}

// Generate a fresh 6-digit OTP, store only its bcrypt hash on the user
// document, and email it (or log it to the console in local dev when
// SMTP is not configured — see utils/mailer.js).
async function issueOtp(user) {
  const otp = String(crypto.randomInt(100000, 1000000)); // 6 digits
  user.otpHash = await bcrypt.hash(otp, 10);
  user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  user.otpAttempts = 0;
  user.otpLastSentAt = new Date();
  await user.save();
  await sendOtpEmail(user.email, otp);
}

// POST /api/auth/signup — create an UNVERIFIED user and email a 6-digit
// OTP. No JWT is issued until POST /api/auth/verify-otp succeeds.
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email and password are all required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    const normalizedEmail = email.toLowerCase();
    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username }],
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    let user;

    if (existing) {
      // Same person retrying signup before verifying: refresh their
      // password and send a new OTP instead of dead-ending them.
      const sameUnverifiedAccount =
        !existing.isVerified &&
        existing.email === normalizedEmail &&
        existing.username === username;
      if (!sameUnverifiedAccount) {
        const field = existing.email === normalizedEmail ? "Email" : "Username";
        return res.status(400).json({ message: `${field} is already taken.` });
      }
      existing.password = hashedPassword;
      user = existing;
      await user.save();
    } else {
      user = await User.create({
        username,
        email: normalizedEmail,
        password: hashedPassword,
        isVerified: false,
      });
    }

    await issueOtp(user);

    res.status(201).json({
      message: "Account created. Enter the 6-digit code sent to your email to verify your account.",
      needsVerification: true,
      email: user.email,
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    res.status(500).json({ message: "Server error during signup." });
  }
});

// POST /api/auth/verify-otp — confirm the OTP, mark verified, return JWT.
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP code are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired code. Please request a new one." });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: "This account is already verified. Please log in." });
    }
    if (!user.otpHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: "This code has expired. Please request a new one." });
    }
    if (user.otpAttempts >= OTP_MAX_ATTEMPTS) {
      return res.status(400).json({ message: "Too many wrong attempts. Please request a new code." });
    }

    const isMatch = await bcrypt.compare(String(otp).trim(), user.otpHash);
    if (!isMatch) {
      user.otpAttempts += 1;
      await user.save();
      return res.status(400).json({ message: "Incorrect code. Please check and try again." });
    }

    user.isVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;
    await user.save();

    res.json({
      message: "Email verified successfully.",
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    console.error("Verify OTP error:", err.message);
    res.status(500).json({ message: "Server error during verification." });
  }
});

// POST /api/auth/resend-otp — send a fresh OTP (60s cooldown).
// Response is intentionally generic so it does not reveal whether an
// account exists for the email.
router.post("/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user && !user.isVerified) {
      const last = user.otpLastSentAt ? user.otpLastSentAt.getTime() : 0;
      const waitMs = OTP_RESEND_COOLDOWN_MS - (Date.now() - last);
      if (waitMs > 0) {
        return res.status(429).json({
          message: `Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting a new code.`,
        });
      }
      await issueOtp(user);
    }

    res.json({
      message: "If an unverified account exists for this email, a new code has been sent.",
    });
  } catch (err) {
    console.error("Resend OTP error:", err.message);
    res.status(500).json({ message: "Server error while resending the code." });
  }
});

// POST /api/auth/login — verify credentials, return JWT + user.
// Unverified accounts are blocked with needsVerification so the
// frontend can show the OTP entry screen.
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email first. Enter the 6-digit code sent to your email, or request a new one.",
        needsVerification: true,
        email: user.email,
      });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error during login." });
  }
});

// GET /api/auth/me — return the current user from the JWT.
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -otpHash");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

module.exports = router;
