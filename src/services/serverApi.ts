import type { ServerInsights } from "./types/server.types";
import { baseApi } from "./baseApi";
import type { Forecast, GetServersBackendResponse, ServerFilters, ServerFlags } from "./types/server.types";
import type { ServerDetails } from "./types/server.types";

// "1.2.3.4" or "1.2.3.4:27015", as the table copies it
const ADDRESS = /^(\d{1,3}(?:\.\d{1,3}){3})(?::\d*)?$/;

export const serverApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getServers: builder.query<
            GetServersBackendResponse, 
            { 
                appid: number; 
                page?: number; 
                limit?: number; 
                sortBy?: string; 
                sortOrder?: 'asc' | 'desc'; 
                search?: string; 
                map?: string; 
                region?: string;
                options?: string;
                isOnline?: boolean;
                isSecure?: boolean;
            }
        >({
            query: ({ 
                appid, 
                page = 1, 
                limit = 100, 
                sortBy = 'rank', 
                search = '', 
                sortOrder = 'asc', 
                map = '', 
                region = '',
                options = '',
                isOnline,
                isSecure
            }) => {
                const params: Record<string, string | number> = { appid, page, limit, sortBy, sortOrder };

                // the API compares the address exactly and without the port
                const text = search.trim();
                const ip = ADDRESS.exec(text)?.[1];
                if (ip) params.ip = ip;
                else if (text) params.search = text;
                if (region) params.region = region;
                if (options) params.options = options;
                if (map) params.map = map;
                
                // false is a real choice, only undefined means "not filtered"
                if (isOnline !== undefined) params.isOnline = String(isOnline);
                if (isSecure !== undefined) params.isSecure = String(isSecure);

                return {
                    url: '/servers',
                    params
                };
            }
        }),

        getServerFilters: builder.query<ServerFilters, number>({
            query: (appid) => `/servers/filters?appid=${appid}`
        }),

        getServerById: builder.query<ServerDetails, number | string>({
            query: (id) => `/servers/${id}`
        }),

        getServerChart: builder.query<{ points: { time: string; players: number | null }[] }, { id: string; period: string }>({
            query: ({ id, period }) => `servers/${id}/chart?period=${period}`,
        }),

        getServerRankChart: builder.query<{ points: { time: string; rank: number | null }[] }, { id: string; period: string }>({
            query: ({ id, period }) => `servers/${id}/rank-chart?period=${period}`,
        }),

        getServerUptimeChart: builder.query<{ points: { time: string; uptimeRatio: number | null }[] }, { id: string; period: string }>({
            query: ({ id, period }) => `servers/${id}/uptime-chart?period=${period}`,
        }),

        getServerForecast: builder.query<Forecast, string>({
            query: (id) => `servers/${id}/forecast`,
        }),

        getServerFlags: builder.query<ServerFlags, string>({
            query: (id) => `servers/${id}/flags`,
        }),

        getServerInsights: builder.query<ServerInsights, string>({
            query: (id) => `servers/${id}/insights`,
        }),
    })
})

export const {
    useGetServersQuery,
    useGetServerFiltersQuery,
    useGetServerByIdQuery,
    useGetServerChartQuery,
    useGetServerRankChartQuery,
    useGetServerUptimeChartQuery,
    useGetServerForecastQuery,
    useGetServerFlagsQuery,
    useGetServerInsightsQuery
} = serverApi;