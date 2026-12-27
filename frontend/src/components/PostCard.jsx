import { useState } from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Avatar,
  IconButton,
  Button,
  Collapse,
  TextField,
  Divider,
  Tooltip,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import SendIcon from "@mui/icons-material/Send";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

// Human-friendly relative time, e.g. "5m ago", "2h ago", "3d ago".
function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
}

// One post in the feed: author, text and/or image, like toggle with
// optimistic UI, and an expandable comments section.
export default function PostCard({ post, onPostUpdate }) {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  const likedByMe = user ? post.likes.includes(user.username) : false;

  // Like/unlike with optimistic update: UI changes instantly,
  // then the server response confirms (or we roll back on error).
  const handleLike = async () => {
    if (!user) return navigate("/login");

    const optimisticLikes = likedByMe
      ? post.likes.filter((u) => u !== user.username)
      : [...post.likes, user.username];
    onPostUpdate({ ...post, likes: optimisticLikes, likeCount: optimisticLikes.length });

    try {
      const { likes, likeCount } = await api.toggleLike(token, post.id);
      onPostUpdate({ ...post, likes, likeCount });
    } catch {
      onPostUpdate(post); // roll back
    }
  };

  const handleAddComment = async () => {
    if (!user) return navigate("/login");
    const text = commentText.trim();
    if (!text) return;

    setPostingComment(true);
    try {
      const { comments, commentCount } = await api.addComment(token, post.id, text);
      onPostUpdate({ ...post, comments, commentCount });
      setCommentText("");
      setShowComments(true);
    } catch {
      // Keep the typed text so the user can retry.
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <Card sx={{ mb: 2.5 }}>
      <CardContent sx={{ pb: 1 }}>
        {/* Author row */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ bgcolor: "primary.main" }}>
            {post.username.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {post.username}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {timeAgo(post.createdAt)}
            </Typography>
          </Box>
        </Box>

        {post.text && (
          <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", mb: post.imageUrl ? 1.5 : 0 }}>
            {post.text}
          </Typography>
        )}
      </CardContent>

      {post.imageUrl && (
        <CardMedia
          component="img"
          image={post.imageUrl}
          alt={`Post by ${post.username}`}
          sx={{ maxHeight: 480, objectFit: "cover" }}
        />
      )}

      <CardContent sx={{ pt: 1.5 }}>
        {/* Like + comment counts; hover on likes shows who liked */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Tooltip title={post.likes.length ? `Liked by ${post.likes.join(", ")}` : "Be the first to like"}>
            <span>
              <IconButton onClick={handleLike} color={likedByMe ? "error" : "default"} size="small">
                {likedByMe ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              </IconButton>
            </span>
          </Tooltip>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {post.likeCount}
          </Typography>

          <Button
            size="small"
            startIcon={<ChatBubbleOutlineIcon />}
            onClick={() => setShowComments((v) => !v)}
            sx={{ ml: 1, color: "text.secondary" }}
          >
            {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
          </Button>
        </Box>

        {/* Expandable comments */}
        <Collapse in={showComments}>
          <Divider sx={{ my: 1.5 }} />
          {post.comments.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              No comments yet. Start the conversation.
            </Typography>
          ) : (
            post.comments.map((comment) => (
              <Box key={comment.id} sx={{ display: "flex", gap: 1.25, mb: 1.25 }}>
                <Avatar sx={{ width: 30, height: 30, fontSize: 14, bgcolor: "secondary.main" }}>
                  {comment.username.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ bgcolor: "background.default", borderRadius: 2, px: 1.5, py: 0.75 }}>
                  <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
                    {comment.username}
                    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                      {timeAgo(comment.createdAt)}
                    </Typography>
                  </Typography>
                  <Typography variant="body2">{comment.text}</Typography>
                </Box>
              </Box>
            ))
          )}
        </Collapse>

        {/* Add comment */}
        <Box sx={{ display: "flex", gap: 1, mt: 1.5, alignItems: "center" }}>
          <TextField
            fullWidth
            size="small"
            placeholder={user ? "Write a comment..." : "Log in to comment"}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
            disabled={!user}
          />
          <IconButton
            color="primary"
            onClick={handleAddComment}
            disabled={!user || !commentText.trim() || postingComment}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
}
