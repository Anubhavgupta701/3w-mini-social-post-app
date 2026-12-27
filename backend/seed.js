require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Post = require("./models/Post");

// Seed script: creates 2 demo users and 5 sample posts so the feed
// is not empty on first deploy. Run with: npm run seed
// Demo login -> email: demo@taskplanet.app / password: demo1234
async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const password = await bcrypt.hash("demo1234", 10);

  // Upsert demo users (safe to run the seed more than once).
  const demo = await User.findOneAndUpdate(
    { email: "demo@taskplanet.app" },
    { username: "demo_user", email: "demo@taskplanet.app", password, isVerified: true },
    { upsert: true, new: true }
  );
  const priya = await User.findOneAndUpdate(
    { email: "priya@taskplanet.app" },
    { username: "priya_sharma", email: "priya@taskplanet.app", password, isVerified: true },
    { upsert: true, new: true }
  );

  const samplePosts = [
    {
      author: demo._id,
      username: demo.username,
      text: "Welcome to the Mini Social Post App! This is a text-only post. Share your thoughts, like and comment below.",
      imageUrl: "",
      likes: ["priya_sharma"],
      comments: [{ username: "priya_sharma", text: "Looks great, the feed feels instant!" }],
    },
    {
      author: priya._id,
      username: priya.username,
      text: "Golden hour in the mountains — some views never get old.",
      imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200",
      likes: ["demo_user"],
      comments: [{ username: "demo_user", text: "Beautiful shot!" }],
    },
    {
      author: demo._id,
      username: demo.username,
      text: "",
      imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200",
      likes: [],
      comments: [],
    },
    {
      author: priya._id,
      username: priya.username,
      text: "Finished my morning run. Small habits, big results. Who else is up early today?",
      imageUrl: "",
      likes: ["demo_user"],
      comments: [],
    },
    {
      author: demo._id,
      username: demo.username,
      text: "Building in public: today I wired up pagination so the feed loads 10 posts at a time with a Load More button.",
      imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200",
      likes: ["priya_sharma"],
      comments: [{ username: "priya_sharma", text: "Clean work!" }],
    },
  ];

  // Only insert sample posts if the feed is empty, to avoid duplicates.
  const existing = await Post.countDocuments();
  if (existing === 0) {
    await Post.insertMany(samplePosts);
    console.log(`Seeded ${samplePosts.length} sample posts.`);
  } else {
    console.log(`Feed already has ${existing} posts, skipping post seed.`);
  }

  console.log("Demo login -> demo@taskplanet.app / demo1234");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
