const mongoose = require("mongoose");

// Comment sub-document — embedded inside a post, NOT a separate collection.
const commentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// Post model — second (and last) collection ("posts").
// Likes are stored as an array of usernames and comments are embedded,
// so the whole app uses exactly 2 collections: users + posts.
const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Denormalized username so the public feed renders without a populate/join.
    username: { type: String, required: true },
    // A post needs text OR image (or both); neither field alone is mandatory.
    text: { type: String, trim: true, maxlength: 1000, default: "" },
    imageUrl: { type: String, trim: true, default: "" },
    likes: [{ type: String }], // usernames of everyone who liked the post
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
