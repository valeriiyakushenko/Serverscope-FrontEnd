import type { FetchBaseQueryMeta } from '@reduxjs/toolkit/query';
import { baseApi } from './baseApi';

export type Provider = 'steam' | 'google' | 'discord';

export interface LoginMethod {
    provider: Provider;
    label: string; // SteamID, Google email or Discord name
}

export interface Me {
    id: number;
    email: string | null; // null: logged in through a service that gave no email
    hasPassword: boolean;
    logins: LoginMethod[];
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
        // the page of the service to go to; connect adds it to the account of the visitor
        startLogin: builder.mutation<{ url: string }, { provider: Provider; connect: boolean }>({
            query: ({ provider, connect }) => post(`/auth/${provider}/start`, { connect }),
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
        addEmail: builder.mutation<void, string>({
            query: (email) => post('/me/email', { email }),
        }),
        disconnect: builder.mutation<void, Provider>({
            query: (provider) => ({ url: `/me/logins/${provider}`, method: 'DELETE' }),
        }),
        // the password, or the word DELETE if the account has none
        deleteAccount: builder.mutation<void, { password: string } | { confirm: string }>({
            query: (body) => ({ url: '/me', method: 'DELETE', body }),
        }),
    }),
});

export const {
    useGetMeQuery,
    useLoginMutation,
    useStartLoginMutation,
    useLogoutMutation,
    useRegisterMutation,
    useResendMutation,
    useForgotMutation,
    useConfirmMutation,
    useResetMutation,
    useChangePasswordMutation,
    useAddEmailMutation,
    useDisconnectMutation,
    useDeleteAccountMutation,
} = accountApi;

// The header and the pages see a login or a logout at once, without another request
export const setMe = (me: Me | null) => accountApi.util.upsertQueryData('getMe', undefined, me);
