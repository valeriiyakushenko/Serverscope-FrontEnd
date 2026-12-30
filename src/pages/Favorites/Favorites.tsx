import { Link, Navigate } from 'react-router-dom';
import { useFavorites } from '../../hooks/useFavorites';
import { usePageMeta } from '../../hooks/usePageMeta';
import { errorText } from '../../services/errorText';
import { useGetGamesQuery } from '../../services/gamesApi';
import { POLLING } from '../../services/polling';
import { rowProps } from '../GameServers/components/ServerRow/rowProps';
import { ServerRow } from '../GameServers/components/ServerRow/ServerRow';
import styles from './Favorites.module.scss';

export function Favorites() {
    usePageMeta({ title: 'Favorites', noindex: true });
    const { me, favorites, isLoading, error } = useFavorites();
    // Names of the games in the order of the Games page, from the same cached answer
    const { data: games, isLoading: isGamesLoading } = useGetGamesQuery(
        { page: 1, sortBy: 'players', sortOrder: 'desc', search: '' },
        POLLING,
    );

    if (me === null) return <Navigate to="/login?next=/favorites" replace />;

    const content = () => {
        if (isLoading || isGamesLoading) return <p className={styles.text}>Loading...</p>;
        if (!favorites) {
            return <p className={styles.error} role="alert">{errorText(error, 'Could not load your favorites. Please try again later.')}</p>;
        }
        if (!favorites.length) {
            return (
                <div className={styles.empty}>
                    <p className={styles.text}>No favorites yet</p>
                    <Link to="/games">Browse games</Link>
                </div>
            );
        }

        const names = new Map(games?.gamesList.map((game) => [game.appid, game.name]));
        // a game missing from the list still shows its servers, at the end
        const appids = new Set([...names.keys(), ...favorites.map((server) => server.appid)]);
        return [...appids].map((appid) => {
            const servers = favorites.filter((server) => server.appid === appid);
            return servers.length > 0 && (
                <section key={appid}>
                    <h2><Link to={`/games/${appid}`}>{names.get(appid) ?? `Game ${appid}`}</Link></h2>
                    <div className={styles.table}>
                        {servers.map((server) => (
                            <ServerRow key={server.id} {...rowProps(server)} isOffline={!server.isOnline} isFavorite />
                        ))}
                    </div>
                </section>
            );
        });
    };

    return (
        <main className={styles.favorites}>
            <h1>Favorites</h1>
            {content()}
        </main>
    );
}
