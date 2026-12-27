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
import { useAuth } from "../context/AuthContext";
import OtpForm from "../components/OtpForm";

// Login page: email + password. If the account is not email-verified
// yet, the backend blocks login and this page switches to the OTP
// entry screen so the user can finish verification right here.
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      return setError("Please enter your email and password.");
    }

    setSubmitting(true);
    try {
      const { token, user } = await api.login(email.trim(), password);
      login(token, user);
      navigate("/");
    } catch (err) {
      if (err.data && err.data.needsVerification) {
        setNeedsVerification(true);
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 440, mx: "auto", mt: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 0.5 }}>
          {needsVerification ? "Verify your email" : "Welcome back"}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {needsVerification
            ? "Your account is not verified yet."
            : "Log in to post, like and comment."}
        </Typography>

        {needsVerification ? (
          <>
            {error && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <OtpForm email={email.trim()} onVerified={() => navigate("/")} />
          </>
        ) : (
          <Box component="form" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
            />
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Button fullWidth variant="contained" type="submit" disabled={submitting} size="large">
              {submitting ? "Logging in..." : "Log in"}
            </Button>
          </Box>
        )}

        <Typography variant="body2" sx={{ mt: 3, textAlign: "center" }}>
          New here?{" "}
          <Link component={RouterLink} to="/signup">
            Create an account
          </Link>
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2, textAlign: "center" }}>
          Demo login: demo@taskplanet.app / demo1234
        </Typography>
      </CardContent>
    </Card>
  );
}
