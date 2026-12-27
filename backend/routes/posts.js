const express = require("express");
const Post = require("../models/Post");
const auth = require("../middleware/auth");

const router = express.Router();

// Shape a post document for the API response (adds like/comment counts).
function formatPost(post) {
  return {
    id: post._id,
    username: post.username,
    text: post.text,
    imageUrl: post.imageUrl,
    likes: post.likes,
    likeCount: post.likes.length,
    comments: post.comments.map((c) => ({
      id: c._id,
      username: c.username,
      text: c.text,
      createdAt: c.createdAt,
    })),
    commentCount: post.comments.length,
    createdAt: post.createdAt,
  };
}

// GET /api/posts?page=1&limit=10 — public feed, newest first, paginated.
router.get("/", async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const total = await Post.countDocuments();
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      posts: posts.map(formatPost),
      page,
      totalPages: Math.ceil(total / limit) || 1,
      totalPosts: total,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error while loading the feed." });
  }
});

// POST /api/posts — create a post (auth required).
// Text OR image is enough; reject only when both are empty.
router.post("/", auth, async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    const imageUrl = (req.body.imageUrl || "").trim();

    if (!text && !imageUrl) {
      return res.status(400).json({ message: "A post needs text, an image URL, or both." });
    }

    const post = await Post.create({
      author: req.user.id,
      username: req.user.username,
      text,
      imageUrl,
      likes: [],
      comments: [],
    });

    res.status(201).json({ post: formatPost(post) });
  } catch (err) {
    res.status(500).json({ message: "Server error while creating the post." });
  }
});

// POST /api/posts/:id/like — toggle like (auth required).
// The liker's username is stored in the post's likes array.
router.post("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    const username = req.user.username;
    if (post.likes.includes(username)) {
      post.likes = post.likes.filter((u) => u !== username); // unlike
    } else {
      post.likes.push(username); // like
    }
    await post.save();

    res.json({ likes: post.likes, likeCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: "Server error while toggling like." });
  }
});

// POST /api/posts/:id/comments — add a comment (auth required).
// The commenter's username is saved with the comment.
router.post("/:id/comments", auth, async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Comment text is required." });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    post.comments.push({ username: req.user.username, text });
    await post.save();

    const formatted = formatPost(post);
    res.status(201).json({ comments: formatted.comments, commentCount: formatted.commentCount });
  } catch (err) {
    res.status(500).json({ message: "Server error while adding the comment." });
  }
});

module.exports = router;
