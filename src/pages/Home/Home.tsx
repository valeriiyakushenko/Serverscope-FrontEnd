import { useGetGamesQuery } from '../../services/gamesApi';
import ServerStatus from '../../components/ServerStatus/ServerStatus';
import GameCard from '../../components/GameCard/GameCard';
import styles from './Home.module.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useServerText } from '../../hooks/useServerText';
import { POLLING } from '../../services/polling';
import { errorText } from '../../services/errorText';
import featuredIcon from '../../img/svg/featured.svg';
import type { GameItem } from '../../services/types/game.type';

function Home() {
    usePageMeta({});

    const { data, isLoading, error } = useGetGamesQuery({
        page: 1,
        sortBy: 'players',
        sortOrder: 'desc',
        search: ''
    }, POLLING);
    useServerText(isLoading);

    const games = data?.gamesList || [];
    const topSixGames = games.slice(0, 6);
    
    const totalOnline = games.reduce((sum: number, game: GameItem) => sum + (game.servers || 0), 0);

    if (isLoading) {
        return (
            <div className={styles.centerContainer}>
                <div className={styles.loader}>Loading games analytics...</div>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className={styles.centerContainer}>
                <div className={styles.error}>{errorText(error, 'Failed to load server infrastructure data.')}</div>
            </div>
        );
    }

    return (
        <div className={styles.pageContainer}>
            <header className={styles.homeHeader}>
                <h3 className={styles.homeHeader__title}>ADVANCED SERVER ANALYTICS</h3>
                <h1 className={styles.homeHeader__description}>
                    Find the right server with real time data that is always up to date
                </h1>
                <p className={styles.homeHeader__info}>
                    Explore player activity, trends, and performance across games
                </p>

                <ServerStatus count={totalOnline} />
            </header>
            
            <main className={styles.homeMain}>
                <h3 className={styles.homeMain__featuredIcon}>
                    <img src={featuredIcon} alt="featuredIcon" />
                    Popular Games
                </h3>

                <div className={styles.homeMain__gamesGrid}>
                    {topSixGames.map((game: GameItem) => {
                        return (
                            <GameCard
                                id={game.id}
                                appid={game.appid}
                                key={game.id}
                                title={game.name}
                                image={game.image_link ?? ''}
                                graphData={game.hourly_online || []}
                                serversCount={game.servers || 0}
                            />
                        );
                    })}
                </div>
            </main>
        </div>
    );
}

export default Home;