import { Routes, Route } from "react-router-dom";
import { Container, Box, Typography } from "@mui/material";
import Navbar from "./components/Navbar";
import Feed from "./pages/Feed";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// App shell: navbar on top, routed pages in a centered column, small footer.
export default function App() {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <Container maxWidth="sm" sx={{ flex: 1, py: 4, px: { xs: 2, sm: 3 } }}>
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </Container>
      <Box component="footer" sx={{ py: 3, textAlign: "center" }}>
        <Typography variant="caption" color="text.secondary">
          Mini Social Post App — React + Node/Express + MongoDB
        </Typography>
      </Box>
    </Box>
  );
}
