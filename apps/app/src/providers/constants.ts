// Same-origin: Access protects admin.*, and the API Worker serves /api/*
// on this domain, so the Access JWT reaches the API. Public API is at
// https://api.rattihy-the-dj.com for the website build.
export const API_URL = import.meta.env.VITE_API_URL ?? "/api";
export const TOKEN_KEY = "refine-auth";
