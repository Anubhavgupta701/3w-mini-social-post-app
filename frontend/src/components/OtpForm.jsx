import { useEffect, useState } from "react";
import { TextField, Button, Typography, Alert, Box } from "@mui/material";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

// OTP entry form shared by Signup and Login (unverified account).
// 6-digit code input, verify button, resend with 60s cooldown.
// On success the user is logged in and onVerified() is called.
export default function OtpForm({ email, onVerified }) {
  const { login } = useAuth();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!/^\d{6}$/.test(otp.trim())) {
      return setError("Enter the 6-digit code sent to your email.");
    }
    setSubmitting(true);
    try {
      const { token, user } = await api.verifyOtp(email, otp.trim());
      login(token, user);
      onVerified();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");
    setResending(true);
    try {
      const data = await api.resendOtp(email);
      setSuccess(data.message || "A new code has been sent.");
      setCooldown(60);
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleVerify}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        We sent a 6-digit verification code to <strong>{email}</strong>. It is
        valid for 10 minutes.
      </Typography>
      <TextField
        fullWidth
        label="Verification code"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
        sx={{ mb: 2 }}
        autoComplete="one-time-code"
        inputProps={{
          inputMode: "numeric",
          style: { letterSpacing: 8, textAlign: "center", fontSize: 20 },
        }}
        autoFocus
      />
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}
      <Button fullWidth variant="contained" type="submit" disabled={submitting} size="large">
        {submitting ? "Verifying..." : "Verify email"}
      </Button>
      <Button
        fullWidth
        variant="text"
        onClick={handleResend}
        disabled={resending || cooldown > 0}
        sx={{ mt: 1 }}
      >
        {cooldown > 0
          ? `Resend code in ${cooldown}s`
          : resending
            ? "Sending..."
            : "Resend code"}
      </Button>
    </Box>
  );
}
