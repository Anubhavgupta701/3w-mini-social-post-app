// Small fetch wrapper around the backend API.
// Base URL comes from VITE_API_URL (see frontend/.env.example).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Something went wrong. Please try again.");
    err.data = data; // e.g. { needsVerification: true, email } on blocked login
    throw err;
  }
  return data;
}

export const api = {
  signup: (username, email, password) =>
    request("/api/auth/signup", { method: "POST", body: { username, email, password } }),
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", body: { email, password } }),
  verifyOtp: (email, otp) =>
    request("/api/auth/verify-otp", { method: "POST", body: { email, otp } }),
  resendOtp: (email) =>
    request("/api/auth/resend-otp", { method: "POST", body: { email } }),
  getPosts: (page = 1, limit = 10) => request(`/api/posts?page=${page}&limit=${limit}`),
  createPost: (token, text, imageUrl) =>
    request("/api/posts", { method: "POST", token, body: { text, imageUrl } }),
  toggleLike: (token, postId) =>
    request(`/api/posts/${postId}/like`, { method: "POST", token }),
  addComment: (token, postId, text) =>
    request(`/api/posts/${postId}/comments`, { method: "POST", token, body: { text } }),
};
