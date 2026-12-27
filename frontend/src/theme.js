import { createTheme } from "@mui/material/styles";

// Custom MUI theme: warm paper background, deep teal + amber accents,
// Fraunces serif for headings and Inter for body text.
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0f5e5c", dark: "#0a4442", light: "#2b7f7c" },
    secondary: { main: "#d97706" },
    background: { default: "#f7f3ec", paper: "#fffdf8" },
    text: { primary: "#1f2421", secondary: "#5b6660" },
  },
  typography: {
    fontFamily: "'Inter', system-ui, sans-serif",
    h4: { fontFamily: "'Fraunces', serif", fontWeight: 600 },
    h5: { fontFamily: "'Fraunces', serif", fontWeight: 600 },
    h6: { fontFamily: "'Fraunces', serif", fontWeight: 600 },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #e8e0d0",
          boxShadow: "0 2px 10px rgba(31, 36, 33, 0.05)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600 },
      },
    },
  },
});

export default theme;
