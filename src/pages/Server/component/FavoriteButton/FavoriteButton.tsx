import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/ui/Button/Button';
import { useFavorites } from '../../../../hooks/useFavorites';
import { errorText } from '../../../../services/errorText';
import { useSetFavoriteMutation } from '../../../../services/favoritesApi';
import type { ServerDetails } from '../../../../services/types/server.types';
import styles from './FavoriteButton.module.scss';

const ANSWERS: Record<string, string> = {
    404: 'This server is no longer on Serverscope.',
    409: 'You already have 100 favorites. Remove one to add another.',
};

export function FavoriteButton({ server }: { server: ServerDetails }) {
    const { me, email, favorites, isLoading, error: listError } = useFavorites();
    const [setFavorite, { isLoading: isSaving, error, originalArgs }] = useSetFavoriteMutation();
    const { pathname, state } = useLocation();
    const navigate = useNavigate();

    const isFavorite = !!favorites?.some((favorite) => favorite.id === server.id);

    // Goes through the login in the history, not in the address: a link must not add servers
    const logIn = (isFavorite: boolean) => navigate(`/login?next=/servers/${server.id}`, {
        state: isFavorite ? { favorite: server.id } : null,
    });

    const save = (email: string, isFavorite: boolean) =>
        setFavorite({ email, server: { ...server, notCounted: !!server.notCounted }, isFavorite });

    // The session has ended meanwhile. An effect: it must not take away a visitor who has already left this page
    const status = error && 'status' in error ? error.status : '';
    useEffect(() => {
        if (status === 401) logIn(!!originalArgs?.isFavorite);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    // Back from the login
    const isAsked = state?.favorite === server.id && email !== undefined && !isLoading;
    useEffect(() => {
        if (!isAsked) return;
        navigate(pathname, { replace: true, state: null }); // not again after a reload
        if (!isFavorite) save(email!, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAsked]);

    // Unknown who it is: the rest of the page works without the button
    if (me === undefined && !isLoading) return null;

    if (email !== undefined && !favorites && !isLoading) {
        return <p className={styles.error}>{errorText(listError, 'Could not load your favorites. Please try again later.')}</p>;
    }

    return (
        <div className={`${styles.favorite} ${isLoading ? styles.loading : ''}`}>
            <Button
                type="button"
                variant="secondary"
                className={styles.button}
                onClick={() => {
                    if (email === undefined) logIn(true);
                    else if (!isSaving) save(email, !isFavorite);
                }}
            >
                {isFavorite ? <><span className={styles.star}>★</span> In favorites</> : '☆ Add to favorites'}
            </Button>
            {error && status !== 401 && (
                <p className={styles.error} role="alert">
                    {ANSWERS[status] ?? errorText(error, 'Could not save. Please try again.')}
                </p>
            )}
        </div>
    );
}
