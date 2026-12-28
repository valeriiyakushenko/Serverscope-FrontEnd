import type { FetchBaseQueryMeta } from '@reduxjs/toolkit/query';
import { baseApi } from './baseApi';

export interface Me {
    email: string | null;
}

interface Credentials {
    email: string;
    password: string;
}

const post = (url: string, body?: object) => ({ url, method: 'POST', body });

export const accountApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // null is a guest: "not logged in" is an answer, not an error
        getMe: builder.query<Me | null, void>({
            query: () => ({ url: '/me', validateStatus: (r) => r.ok || r.status === 401 }),
            transformResponse: (body: Me, meta: FetchBaseQueryMeta | undefined) => (meta?.response?.ok ? body : null),
        }),

        login: builder.mutation<Me, Credentials>({
            query: (body) => post('/auth/login', body),
        }),
        logout: builder.mutation<void, void>({
            query: () => post('/auth/logout'),
        }),
        register: builder.mutation<void, Credentials>({
            query: (body) => post('/auth/register', body),
        }),
        resend: builder.mutation<void, string>({
            query: (email) => post('/auth/resend', { email }),
        }),
        forgot: builder.mutation<void, string>({
            query: (email) => post('/auth/forgot', { email }),
        }),
        confirm: builder.mutation<void, string>({
            query: (token) => post('/auth/confirm', { token }),
        }),
        reset: builder.mutation<void, { token: string; password: string }>({
            query: (body) => post('/auth/reset', body),
        }),
        changePassword: builder.mutation<void, { currentPassword: string; password: string }>({
            query: (body) => post('/me/password', body),
        }),
        deleteAccount: builder.mutation<void, string>({
            query: (password) => ({ url: '/me', method: 'DELETE', body: { password } }),
        }),
    }),
});

export const {
    useGetMeQuery,
    useLoginMutation,
    useLogoutMutation,
    useRegisterMutation,
    useResendMutation,
    useForgotMutation,
    useConfirmMutation,
    useResetMutation,
    useChangePasswordMutation,
    useDeleteAccountMutation,
} = accountApi;

// The header and the pages see a login or a logout at once, without another request
export const setMe = (me: Me | null) => accountApi.util.upsertQueryData('getMe', undefined, me);
