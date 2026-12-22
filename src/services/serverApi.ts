import type { ServerInsights } from "./types/server.types";
import { baseApi } from "./baseApi";
import type { Forecast, GetServersBackendResponse, ServerFlags } from "./types/server.types";
import type { ServerItem } from "./types/server.types";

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
                  address?: string;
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
                address = '',
                isOnline,
                isSecure
            }) => {
                const params: Record<string, any> = { appid, page, limit, sortBy, sortOrder };

                if (search.trim()) params.search = search.trim();
                if (map.trim()) params.map = map.trim();
                
                // бекенд шукає точний ip, а таблиця копіює адресу як ip:порт
                const ip = address.split(':')[0].trim();
                if (ip) params.ip = ip;
                
                // Додаємо фільтри, лише якщо вони чітко вибрані (не undefined)
                if (isOnline !== undefined) params.isOnline = String(isOnline);
                if (isSecure !== undefined) params.isSecure = String(isSecure);

                return {
                    url: '/servers',
                    params
                };
            }
        }),

        getServerById: builder.query<ServerItem, number | string>({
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
    useGetServerByIdQuery,
    useGetServerChartQuery,
    useGetServerRankChartQuery,
    useGetServerUptimeChartQuery,
    useGetServerForecastQuery,
    useGetServerFlagsQuery,
    useGetServerInsightsQuery
} = serverApi;