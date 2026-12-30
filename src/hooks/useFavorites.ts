import { skipToken } from '@reduxjs/toolkit/query';
import { useGetMeQuery } from '../services/accountApi';
import { useGetFavoritesQuery } from '../services/favoritesApi';
import { POLLING } from '../services/polling';

// favorites is undefined for a guest, while loading and after an error
export function useFavorites() {
    const { data: me, isLoading: isMeLoading } = useGetMeQuery();
    const userId = me?.id;
    const { currentData: favorites, isLoading, error } = useGetFavoritesQuery(userId ?? skipToken, POLLING);
    return { me, userId, favorites, isLoading: isMeLoading || isLoading, error };
}
