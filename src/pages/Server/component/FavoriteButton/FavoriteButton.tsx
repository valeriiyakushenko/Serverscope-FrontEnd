import { useEffect, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFavorites } from '../../../../hooks/useFavorites';
import { errorText } from '../../../../services/errorText';
import { useSetFavoriteMutation } from '../../../../services/favoritesApi';
import type { ServerDetails } from '../../../../services/types/server.types';
import styles from './FavoriteButton.module.scss';

const ANSWERS: Record<string, string> = {
    404: 'This server is no longer on Serverscope.',
    409: 'You already have 100 favorites. Remove one to add another.',
};

// A star before the name of the server, which is the children
export function FavoriteButton({ server, children }: { server: ServerDetails; children: ReactNode }) {
    const { me, userId, favorites, isLoading, error: listError } = useFavorites();
    const [setFavorite, { isLoading: isSaving, error, originalArgs }] = useSetFavoriteMutation();
    const { pathname, state } = useLocation();
    const navigate = useNavigate();

    const isFavorite = !!favorites?.some((favorite) => favorite.id === server.id);

    // Goes through the login in the history, not in the address: a link must not add servers
    const logIn = (isFavorite: boolean) => navigate(`/login?next=/servers/${server.id}`, {
        state: isFavorite ? { favorite: server.id } : null,
    });

    const save = (userId: number, isFavorite: boolean) =>
        setFavorite({ userId, server: { ...server, notCounted: !!server.notCounted }, isFavorite });

    // The session has ended meanwhile. An effect: it must not take away a visitor who has already left this page
    const status = error && 'status' in error ? error.status : '';
    useEffect(() => {
        if (status === 401) logIn(!!originalArgs?.isFavorite);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    // Back from the login
    const isAsked = state?.favorite === server.id && userId !== undefined && !isLoading;
    useEffect(() => {
        if (!isAsked) return;
        navigate(pathname, { replace: true, state: null }); // not again after a reload
        if (!isFavorite) save(userId!, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAsked]);

    // Unknown who it is: the rest of the page works without the button
    if (me === undefined && !isLoading) return children;

    if (userId !== undefined && !favorites && !isLoading) {
        return (
            <>
                {children}
                <p className={styles.error}>{errorText(listError, 'Could not load your favorites. Please try again later.')}</p>
            </>
        );
    }

    return (
        <>
            <div className={styles.name}>
                <button
                    type="button"
                    className={`${styles.star} ${isFavorite ? styles.active : ''} ${isLoading ? styles.loading : ''}`}
                    aria-label="Favorite"
                    aria-pressed={isFavorite}
                    title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    onClick={() => {
                        if (userId === undefined) logIn(true);
                        else if (!isSaving) save(userId, !isFavorite);
                    }}
                >
                    <svg viewBox="0 0 28 28" aria-hidden="true">
                        <path d="M14 3l3.4 7.3 8 1-5.9 5.5 1.5 7.9-7-3.9-7 3.9 1.5-7.9-5.9-5.5 8-1z" />
                    </svg>
                </button>
                {children}
            </div>
            {error && status !== 401 && (
                <p className={styles.error} role="alert">
                    {ANSWERS[status] ?? errorText(error, 'Could not save. Please try again.')}
                </p>
            )}
        </>
    );
}
