export type Role = "citizen" | "volunteer" | "admin";

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  phone: string;
  skills: string;
  availability: "available" | "busy" | "offline";
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export type DisasterType = "flood" | "fire" | "cyclone" | "earthquake" | "landslide" | "heatwave";
export type Severity = "low" | "medium" | "high" | "critical";
export type DisasterStatus = "active" | "monitoring" | "resolved";

export interface Disaster {
  id: number;
  type: DisasterType;
  title: string;
  description: string;
  severity: Severity;
  status: DisasterStatus;
  region: string;
  lat: number;
  lng: number;
  affected_population: number;
  started_at: string;
}

export type SOSStatus = "pending" | "acknowledged" | "dispatched" | "rescued" | "closed";

export interface SOSRequest {
  id: number;
  client_ref: string;
  reporter_name: string;
  message: string;
  emergency_type: string;
  lat: number;
  lng: number;
  address: string;
  image_url: string;
  voice_url: string;
  priority: Severity;
  status: SOSStatus;
  assigned_team: string;
  created_at: string;
  updated_at: string;
}

export interface Shelter {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  capacity: number;
  occupancy: number;
  food_available: boolean;
  water_available: boolean;
  medical_available: boolean;
  contact: string;
}

export interface Hospital {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  beds_available: number;
  contact: string;
}

export interface RescueTeam {
  id: number;
  name: string;
  type: string;
  status: "available" | "deployed";
  members_count: number;
  lat: number;
  lng: number;
  assigned_sos_id: number | null;
}

export interface BlockedRoad {
  id: number;
  name: string;
  reason: string;
  coordinates: [number, number][];
}

export interface EvacuationRoute {
  id: number;
  name: string;
  coordinates: [number, number][];
  destination_shelter_id: number | null;
}

export interface Volunteer {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  skills: string;
  availability: string;
  lat: number;
  lng: number;
}

export type TaskStatus = "open" | "assigned" | "in_progress" | "done";

export interface VolunteerTask {
  id: number;
  volunteer_id: number | null;
  title: string;
  description: string;
  required_skill: string;
  location: string;
  status: TaskStatus;
  created_at: string;
}

export type DonationType = "food" | "clothes" | "medicine" | "money";
export type DonationStatus = "pledged" | "collected" | "in_transit" | "delivered";

export interface Donation {
  id: number;
  donor_name: string;
  type: DonationType;
  description: string;
  quantity: string;
  amount: number;
  status: DonationStatus;
  destination: string;
  created_at: string;
}

export interface MissingPerson {
  id: number;
  name: string;
  age: number;
  gender: string;
  last_seen_location: string;
  description: string;
  photo_url: string;
  status: "missing" | "found";
  created_at: string;
}

export interface FaceMatchResult {
  id: number;
  name: string;
  photo_url: string;
  similarity: number;
}

export interface ImageAnalysisResult {
  label: string;
  confidence: number;
  guidance: string;
  all_scores: Record<string, number>;
}

export interface RiskPrediction {
  region: string;
  disaster_type: string;
  risk_score: number;
  risk_level: Severity;
  factors: Record<string, number>;
}

export interface AnalyticsSummary {
  total_sos_requests: number;
  active_disasters: number;
  rescued_count: number;
  pending_count: number;
  total_volunteers: number;
  total_shelters: number;
  shelter_occupancy_rate: number;
  total_donations_value: number;
  avg_response_time_minutes: number;
  sos_by_status: Record<string, number>;
  sos_by_day: { date: string; count: number }[];
  disasters_by_type: Record<string, number>;
  response_time_trend: { day: string; avg_minutes: number }[];
  resource_usage: Record<string, number>;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  language?: string;
}
