import { baseApi } from './baseApi';
import type { FastGrowing, GameChart, GameItem, GamePlaces, TransformedGamesResponse, GetGamesBackendResponse } from './types/game.type';
import type { Forecast } from './types/server.types';

export const gamesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGames: builder.query<TransformedGamesResponse, { page: number; sortBy: string; sortOrder: 'asc' | 'desc'; search: string }>({
      query: ({ page = 1, sortBy = 'players', sortOrder = 'desc', search = '' }) => {
        const params: Record<string, string | number> = { page, sortBy, order: sortOrder };

        if (search && search.trim() !== '') {
          params.search = search.trim();
        }

        return {
          url: '/games',
          params,
        };
      },
      transformResponse: (response: GetGamesBackendResponse): TransformedGamesResponse => ({
        gamesList: response.data || [],
        total: response.total || 0,
        limit: response.limit || 20,
      })
    }),

    getGameById: builder.query<GameItem, number | string>({
      query: (id) => `/games/${id}`,
    }),

    getGameChart: builder.query<GameChart, { appid: number; period: '24h' | '7d' | '30d' }>({
      query: ({ appid, period }) => ({ url: `/games/${appid}/chart`, params: { period } }),
    }),

    getGameForecast: builder.query<Forecast, number>({
      query: (id) => `/games/${id}/forecast`,
    }),

    getGamePlaces: builder.query<GamePlaces, { appid: number; place: 'maps' | 'regions'; period: '24h' | '7d' }>({
      query: ({ appid, place, period }) => ({ url: `/games/${appid}/${place}`, params: { period } }),
    }),

    getFastGrowing: builder.query<FastGrowing, void>({
      query: () => '/games/fast-growing',
    }),
  }),
  overrideExisting: false,
});

export const { 
  useGetGamesQuery, 
  useGetGameByIdQuery,
  useGetGameChartQuery,
  useGetGameForecastQuery,
  useGetGamePlacesQuery,
  useGetFastGrowingQuery
} = gamesApi;