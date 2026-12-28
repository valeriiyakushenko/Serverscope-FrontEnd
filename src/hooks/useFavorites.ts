import { skipToken } from '@reduxjs/toolkit/query';
import { useGetMeQuery } from '../services/accountApi';
import { useGetFavoritesQuery } from '../services/favoritesApi';
import { POLLING } from '../services/polling';

// favorites is undefined for a guest, while loading and after an error
export function useFavorites() {
    const { data: me, isLoading: isMeLoading } = useGetMeQuery();
    const email = me ? me.email ?? '' : undefined;
    const { currentData: favorites, isLoading, error } = useGetFavoritesQuery(email ?? skipToken, POLLING);
    return { me, email, favorites, isLoading: isMeLoading || isLoading, error };
}
