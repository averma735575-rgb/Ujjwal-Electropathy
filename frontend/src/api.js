import axios from "axios";

const LOCAL_API_URL = "http://localhost:5000/api";
const PRODUCTION_API_URL = "https://ujjwal-electropathy-web.onrender.com/api";
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const usesLoopbackApi = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(configuredApiUrl || "");
const API_URL = import.meta.env.PROD
  ? configuredApiUrl && !usesLoopbackApi
    ? configuredApiUrl
    : PRODUCTION_API_URL
  : configuredApiUrl || LOCAL_API_URL;

// Origin of the backend (API_URL without the trailing /api), e.g.
// "http://localhost:5000". Used to turn the relative paths returned by the
// upload endpoint (e.g. "/uploads/xyz.png") into absolute URLs, since the
// frontend and backend run on different ports/origins in dev.
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" }
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Resolves any image value coming from the API (or typed in by an admin)
// into a URL the <img> tag can actually load:
//  - empty/falsy -> "" (nothing to show)
//  - already absolute ("http://...", "https://...", "data:...") -> unchanged
//  - relative upload path ("/uploads/xyz.png") -> prefixed with API_ORIGIN
export function resolveImageUrl(value) {
  if (!value) return "";
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
  return `${API_ORIGIN}${value.startsWith("/") ? "" : "/"}${value}`;
}