import axios from "axios";
import type {
  AnalyticsSummary,
  AuthResponse,
  BlockedRoad,
  Disaster,
  Donation,
  EvacuationRoute,
  FaceMatchResult,
  Hospital,
  ImageAnalysisResult,
  MissingPerson,
  RescueTeam,
  RiskPrediction,
  Role,
  SOSRequest,
  Shelter,
  User,
  Volunteer,
  VolunteerTask,
} from "../types";

// Vite dev server proxies /api to the FastAPI backend (see vite.config.ts),
// so relative paths work in both dev and a same-origin production deploy.
export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("genrescue_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Auth ---
export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>("/auth/login", { email, password }).then((r) => r.data),
  register: (payload: { full_name: string; email: string; password: string; role: Role; phone?: string; skills?: string }) =>
    api.post<AuthResponse>("/auth/register", payload).then((r) => r.data),
  me: () => api.get<User>("/auth/me").then((r) => r.data),
};

// --- Disasters ---
export const disasterApi = {
  list: (status?: string) => api.get<Disaster[]>("/disasters", { params: { status } }).then((r) => r.data),
  hospitals: () => api.get<Hospital[]>("/disasters/hospitals").then((r) => r.data),
  rescueTeams: () => api.get<RescueTeam[]>("/disasters/rescue-teams").then((r) => r.data),
  blockedRoads: () => api.get<BlockedRoad[]>("/disasters/blocked-roads").then((r) => r.data),
  evacuationRoutes: () => api.get<EvacuationRoute[]>("/disasters/evacuation-routes").then((r) => r.data),
};

// --- SOS ---
export const sosApi = {
  create: (payload: Partial<SOSRequest> & { lat: number; lng: number }) =>
    api.post<SOSRequest>("/sos", payload).then((r) => r.data),
  list: (status?: string) => api.get<SOSRequest[]>("/sos", { params: { status } }).then((r) => r.data),
  get: (id: number) => api.get<SOSRequest>(`/sos/${id}`).then((r) => r.data),
  updateStatus: (id: number, status: string, assigned_team?: string) =>
    api.patch<SOSRequest>(`/sos/${id}/status`, { status, assigned_team }).then((r) => r.data),
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<{ url: string }>("/sos/upload", form).then((r) => r.data);
  },
};

// --- Shelters ---
export const shelterApi = {
  list: () => api.get<Shelter[]>("/shelters").then((r) => r.data),
  create: (payload: Partial<Shelter>) => api.post<Shelter>("/shelters", payload).then((r) => r.data),
  update: (id: number, payload: Partial<Shelter>) => api.patch<Shelter>(`/shelters/${id}`, payload).then((r) => r.data),
};

// --- Volunteers ---
export const volunteerApi = {
  list: () => api.get<Volunteer[]>("/volunteers").then((r) => r.data),
  tasks: (status?: string) => api.get<VolunteerTask[]>("/volunteers/tasks", { params: { status } }).then((r) => r.data),
  createTask: (payload: Partial<VolunteerTask>) => api.post<VolunteerTask>("/volunteers/tasks", payload).then((r) => r.data),
  suggestedMatches: (taskId: number) => api.get<Volunteer[]>(`/volunteers/tasks/${taskId}/suggested-matches`).then((r) => r.data),
  assignTask: (taskId: number, volunteer_id: number) =>
    api.post<VolunteerTask>(`/volunteers/tasks/${taskId}/assign`, { volunteer_id }).then((r) => r.data),
  completeTask: (taskId: number) => api.post<VolunteerTask>(`/volunteers/tasks/${taskId}/complete`).then((r) => r.data),
};

// --- Donations ---
export const donationApi = {
  list: (type?: string) => api.get<Donation[]>("/donations", { params: { type } }).then((r) => r.data),
  create: (payload: Partial<Donation>) => api.post<Donation>("/donations", payload).then((r) => r.data),
  updateStatus: (id: number, status: string) => api.patch<Donation>(`/donations/${id}/status`, { status }).then((r) => r.data),
  summary: () => api.get("/donations/summary").then((r) => r.data),
};

// --- Missing persons ---
export const missingPersonApi = {
  list: (status?: string) => api.get<MissingPerson[]>("/missing-persons", { params: { status } }).then((r) => r.data),
  create: (payload: Partial<MissingPerson>) => api.post<MissingPerson>("/missing-persons", payload).then((r) => r.data),
  markFound: (id: number) => api.patch<MissingPerson>(`/missing-persons/${id}/found`).then((r) => r.data),
  matchFace: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<FaceMatchResult[]>("/missing-persons/match", form).then((r) => r.data);
  },
};

// --- Chatbot ---
export const chatbotApi = {
  send: (session_id: string, message: string, language = "en") =>
    api.post<{ reply: string; language: string }>("/chatbot/message", { session_id, message, language }).then((r) => r.data),
};

// --- Image analysis ---
export const imageAnalysisApi = {
  analyze: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<ImageAnalysisResult>("/image-analysis/analyze", form).then((r) => r.data);
  },
};

// --- Predictions ---
export const predictionApi = {
  list: (region?: string) => api.get<RiskPrediction[]>("/predictions", { params: { region } }).then((r) => r.data),
  regions: () => api.get<{ regions: string[]; disaster_types: string[] }>("/predictions/regions").then((r) => r.data),
};

// --- Analytics ---
export const analyticsApi = {
  summary: () => api.get<AnalyticsSummary>("/analytics/summary").then((r) => r.data),
};

// --- Admin ---
export const adminApi = {
  overview: () => api.get("/admin/overview").then((r) => r.data),
  allocateTeam: (sosId: number, teamId: number) => api.post<RescueTeam>(`/admin/sos/${sosId}/allocate-team/${teamId}`).then((r) => r.data),
  releaseTeam: (teamId: number) => api.post<RescueTeam>(`/admin/rescue-teams/${teamId}/release`).then((r) => r.data),
};
