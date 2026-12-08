import api, { API_URL, TOKEN_KEY } from "./api";

// Analysis can take minutes on CPU, so no timeout. onProgress receives 0-100.
export const analyzeVideo = (file, onProgress) => {
  const form = new FormData();
  form.append("video", file);
  return api
    .post("/videos/analyze", form, {
      timeout: 0,
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })
    .then((r) => r.data.analysis);
};

export const listAnalyses = (params) => api.get("/videos", { params }).then((r) => r.data);
export const getAnalysis = (id) => api.get(`/videos/${id}`).then((r) => r.data.analysis);
export const deleteAnalysis = (id) => api.delete(`/videos/${id}`).then((r) => r.data);

// <video> tags cannot send headers, so the file route accepts the token as a query parameter
export const videoUrl = (id) => `${API_URL}/videos/${id}/file?token=${localStorage.getItem(TOKEN_KEY)}`;
