import { AppBar, Toolbar, Typography, Button, Box, Avatar, Chip } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Top navbar: brand on the left; username + Logout when logged in,
// Login / Signup buttons otherwise.
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: "primary.dark" }}>
      <Toolbar sx={{ maxWidth: 760, width: "100%", mx: "auto", px: { xs: 2, sm: 3 } }}>
        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          sx={{ color: "#fff", textDecoration: "none", flexGrow: 1, letterSpacing: 0.3 }}
        >
          Mini Social
        </Typography>

        {user ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Chip
              avatar={<Avatar>{user.username.charAt(0).toUpperCase()}</Avatar>}
              label={user.username}
              sx={{ bgcolor: "rgba(255,255,255,0.16)", color: "#fff" }}
            />
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button color="inherit" component={RouterLink} to="/login">
              Login
            </Button>
            <Button
              variant="contained"
              color="secondary"
              component={RouterLink}
              to="/signup"
            >
              Sign up
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
