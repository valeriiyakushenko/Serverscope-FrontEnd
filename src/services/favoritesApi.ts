import { setMe } from './accountApi';
import { baseApi } from './baseApi';
import type { ListedServer } from './types/server.types';

const isLoggedOut = (error: unknown) =>
    (error as { error?: { status?: unknown } } | undefined)?.error?.status === 401;

export const favoritesApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // The argument is the visitor's email: the next one to log in on this page must not see this list
        getFavorites: builder.query<ListedServer[], string>({
            query: () => '/me/favorites',
            providesTags: ['Favorites'],
            // the session has ended meanwhile: the site shows a guest again
            onQueryStarted: (_, { dispatch, queryFulfilled }) => {
                queryFulfilled.catch((error) => {
                    if (isLoggedOut(error)) dispatch(setMe(null));
                });
            },
        }),

        // Changes the list at once and puts it back when the API refuses
        setFavorite: builder.mutation<void, { email: string; server: ListedServer; isFavorite: boolean }>({
            query: ({ server, isFavorite }) => ({
                url: `/me/favorites/${server.id}`,
                method: isFavorite ? 'PUT' : 'DELETE',
            }),
            // the API knows the order, and after an error also what is really saved
            invalidatesTags: ['Favorites'],
            onQueryStarted: ({ email, server, isFavorite }, { dispatch, queryFulfilled }) => {
                const patch = dispatch(favoritesApi.util.updateQueryData('getFavorites', email, (list) => {
                    const others = list.filter((favorite) => favorite.id !== server.id);
                    return isFavorite ? [...others, server] : others;
                }));
                queryFulfilled.catch((error) => {
                    patch.undo();
                    if (isLoggedOut(error)) dispatch(setMe(null));
                });
            },
        }),
    }),
});

export const { useGetFavoritesQuery, useSetFavoriteMutation } = favoritesApi;
