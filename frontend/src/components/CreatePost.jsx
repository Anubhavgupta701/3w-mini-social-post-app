import { useState } from "react";
import {
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  Alert,
  Avatar,
  Typography,
} from "@mui/material";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

// Create-post box (only rendered when logged in).
// Text OR image URL is enough — the Post button enables when either is filled.
export default function CreatePost({ onPostCreated }) {
  const { user, token } = useAuth();
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canPost = text.trim() !== "" || imageUrl.trim() !== "";

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);
    try {
      const { post } = await api.createPost(token, text.trim(), imageUrl.trim());
      onPostCreated(post); // prepend to feed instantly, no refetch needed
      setText("");
      setImageUrl("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
          <Avatar sx={{ bgcolor: "primary.main" }}>
            {user.username.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Share something, {user.username}
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={2}
              placeholder="What's on your mind?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              placeholder="Image URL (optional — text or image, either works)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              sx={{ mt: 1.5 }}
              InputProps={{
                startAdornment: <ImageOutlinedIcon sx={{ mr: 1, color: "text.secondary" }} />,
              }}
            />
            {imageUrl.trim() && (
              <Box
                component="img"
                src={imageUrl.trim()}
                alt="Post preview"
                sx={{ mt: 1.5, maxHeight: 220, width: "100%", objectFit: "cover", borderRadius: 2 }}
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
            )}
            {error && (
              <Alert severity="error" sx={{ mt: 1.5 }}>
                {error}
              </Alert>
            )}
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.5 }}>
              <Button
                variant="contained"
                disabled={!canPost || submitting}
                onClick={handleSubmit}
              >
                {submitting ? "Posting..." : "Post"}
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
