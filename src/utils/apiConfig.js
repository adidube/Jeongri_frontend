// Dynamic Backend API Base URL
// In production, requests will route to the Vercel deployed backend.
// In development, it uses an empty string to leverage the local Vite dev server proxy to localhost:5000.
export const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://jeongri-backend.vercel.app' : '');
