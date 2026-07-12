import axios from "axios";

// Base URL for the Flask backend. Override with a .env value if needed:
// VITE_API_BASE_URL=http://127.0.0.1:5000/api
const BASE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  "http://127.0.0.1:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// --- Home -------------------------------------------------------------
export const getHomeData = () => api.get("/home").then((res) => res.data);

// --- Dashboard ----------------------------------------------------------
export const getDashboardData = () => api.get("/dashboard").then((res) => res.data);

// --- Scheme Eligibility Checker ------------------------------------------
export const checkEligibility = (profile) =>
  api.post("/eligibility-check", profile).then((res) => res.data);

// --- Government Process Guide ---------------------------------------------
export const getProcessGuides = (query = "") =>
  api.get("/process-guide", { params: query ? { q: query } : {} }).then((res) => res.data);

export const getProcessGuideById = (id) =>
  api.get(`/process-guide/${id}`).then((res) => res.data);

// --- Document Explainer ----------------------------------------------------
export const explainDocument = (file, language) => {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("language", language);

  return api
    .post("/document-explainer", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);
};

// --- Health check -----------------------------------------------------
export const checkHealth = () => api.get("/health").then((res) => res.data);

export default api;
