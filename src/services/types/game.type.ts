export interface GameItem {
  id: number;
  appid: number;
  name: string;
  image_link: string | null;
  players: number;
  servers: number;
  hourly_online: number[];
  updated_at: string;
  // Servers left out of the numbers above at the same moment. null or no field: nothing is left out of this game
  notCounted?: { servers: number; players: number; atLeast: boolean } | null;
}

export interface GetGamesBackendResponse {
  data: GameItem[];
  total: number;
  page: number;
  limit: number;
}

export interface TransformedGamesResponse {
  gamesList: GameItem[];
  total: number;
  limit: number;
}

// One point per hour. null: nothing was collected in this hour, or it is not counted yet
export interface GameChart {
  points: { time: string; players: number | null; servers: number | null }[];
}

// A row of /maps has `map`, a row of /regions has `region`
export interface GamePlaces {
  from: string | null;
  data: { map?: string; region?: number; players: number; servers: number; peakPlayers: number }[];
}

export interface FastGrowingGame {
  appid: number;
  name: string;
  data: {
    place: number;
    id: number;
    name: string;
    ip: string;
    gamePort: number;
    averagePlayers: number;
    previousAveragePlayers: number; // 0 = a new server
  }[];
}

export interface FastGrowing {
  calculatedAt: string | null; // null before the first calculation
  games: FastGrowingGame[];
}
