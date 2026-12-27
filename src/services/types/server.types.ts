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
  bots?: number | null;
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

// A row of the list. Servers that are not counted come only with a search and are always the last ones
export interface ListedServer extends ServerItem {
  notCounted?: boolean;
}

export interface ServerDetails extends ServerItem {
  notCounted?: { reason: string; since: string; lastSeenAt: string; until: string } | null; // null: counted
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

interface FilterValue {
  value: string;
  servers: number;
}

// Online servers for each value; an empty array means that the filter is useless for this game
export interface ServerFilters {
  regions: FilterValue[];
  maps: FilterValue[];
  options: { key: string; label: string; values: (FilterValue & { label: string })[] }[];
}

export interface GetServersBackendResponse {
  data: ListedServer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ActivityCell {
  day: number; // 1 is Monday, UTC
  hour: number; // UTC
  players: number | null;
}

// Any number can be null: no data
export interface ServerInsights {
  activity: { cells: ActivityCell[]; fullHoursPerDay: number | null } | null;
  passport: {
    rankedServers: number | null;
    average7d: number | null;
    averagePrevious7d: number | null;
    record: { players: number | null; day: string } | null; // UTC day
    trackedSince: string | null;
  };
  details: { key: string; label: string; value: string; time: string | null }[];
}
