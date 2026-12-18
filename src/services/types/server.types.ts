export interface ServerItem {
  id: number;
  ip: string;
  queryPort: number;
  gamePort: number;
  name: string;
  appid: number;
  map: string;
  isSecure: boolean;
  isDedicated: boolean;
  os: string;
  region: number;
  country?: string | null;
  maxPlayers: number;
  players: number;
  rank: number;
  hourlyOnline: number[];
  isOnline: boolean;
  version: string;
  lastSeenAt: string;
  updatedAt: string;
  popularity?: number;
  stability?: number;
  createdAt?: string;
}

export interface Forecast {
  madeAt: string | null;
  points: { time: string; players: number; model: string }[];
}

export interface ServerFlags {
  from: string | null;
  to: string | null;
  flags: {
    rule: string;
    class: 'hard' | 'soft' | 'info';
    active: boolean;
    days: string[]; // latest first
    reason: string;
  }[];
}

export interface GetServersBackendResponse {
  data: ServerItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}