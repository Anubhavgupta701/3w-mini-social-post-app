import { useState } from "react";
import {
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Box,
  Link,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { api } from "../api";
import OtpForm from "../components/OtpForm";

// Signup page: step 1 username + email + password, step 2 email OTP
// verification. The account cannot log in until the OTP is confirmed.
export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = details, 2 = OTP
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !email.trim() || !password) {
      return setError("Please fill in username, email and password.");
    }
    if (username.trim().length < 3) {
      return setError("Username must be at least 3 characters long.");
    }
    if (password.length < 6) {
      return setError("Password must be at least 6 characters long.");
    }

    setSubmitting(true);
    try {
      await api.signup(username.trim(), email.trim(), password);
      setStep(2); // OTP sent — show the verification screen
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 440, mx: "auto", mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 0.5 }}>
          {step === 1 ? "Join Mini Social" : "Verify your email"}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {step === 1
            ? "Create an account to start posting. We will email you a verification code."
            : "One last step before you start posting."}
        </Typography>

        {step === 1 ? (
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={{ mb: 2 }}
              autoComplete="username"
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 2 }}
              autoComplete="email"
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 2 }}
              autoComplete="new-password"
              helperText="At least 6 characters"
            />
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Button fullWidth variant="contained" type="submit" disabled={submitting} size="large">
              {submitting ? "Sending code..." : "Sign up"}
            </Button>
          </Box>
        ) : (
          <OtpForm email={email.trim()} onVerified={() => navigate("/")} />
        )}

        <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
          Already have an account?{" "}
          <Link component={RouterLink} to="/login">
            Log in
          </Link>
        </Typography>
      </CardContent>
    </Card>
  );
}
