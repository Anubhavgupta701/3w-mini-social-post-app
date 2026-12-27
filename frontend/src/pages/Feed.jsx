import { useEffect, useState, useCallback } from "react";
import { Box, Button, CircularProgress, Typography, Alert } from "@mui/material";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

const PAGE_SIZE = 10;

// Public feed page: newest posts first, "Load more" pagination.
// The create-post box appears only when the user is logged in.
export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const loadPage = useCallback(async (pageToLoad, append) => {
    const data = await api.getPosts(pageToLoad, PAGE_SIZE);
    setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
    setPage(data.page);
    setTotalPages(data.totalPages);
  }, []);

  useEffect(() => {
    loadPage(1, false)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [loadPage]);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      await loadPage(page + 1, true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  };

  // Replace one post in state (used by like/comment optimistic updates).
  const handlePostUpdate = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
  };

  // New posts appear at the top of the feed instantly.
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        The Feed
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Everyone's posts, newest first. Like and comment to join in.
      </Typography>

      {user && <CreatePost onPostCreated={handlePostCreated} />}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : posts.length === 0 ? (
        <Typography color="text.secondary" sx={{ textAlign: "center", py: 6 }}>
          No posts yet. {user ? "Be the first to post!" : "Log in and be the first to post!"}
        </Typography>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onPostUpdate={handlePostUpdate} />
          ))}

          {page < totalPages && (
            <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
              <Button variant="outlined" onClick={handleLoadMore} disabled={loadingMore}>
                {loadingMore ? "Loading..." : "Load more posts"}
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
