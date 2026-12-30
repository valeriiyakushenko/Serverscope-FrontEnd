import React, { useState } from 'react'
import styles from './Games.module.scss'
import { GamesTable } from '../../components/GamesTable/GamesTable';
import { useGetGamesQuery } from '../../services/gamesApi';
import { usePageMeta } from '../../hooks/usePageMeta';
import { POLLING } from '../../services/polling';
import searchIcon from '../../img/svg/search-normal.svg'
import driver from '../../img/svg/driver.svg'

function Games() {
  usePageMeta({
    title: 'Steam Games by Servers and Players',
    description: "Servers and players online in 16 Steam games: Rust, DayZ, Counter-Strike 2, Garry's Mod and more. Updated every 15 minutes.",
  });

  const [searchTerm, setSearchTerm] = useState("");

  // Totals cover all games, so they have their own request without the search text.
  // All 16 games fit in the first page of 20
  const { data } = useGetGamesQuery({ page: 1, sortBy: 'players', sortOrder: 'desc', search: '' }, POLLING);
  const games = data?.gamesList ?? [];
  const stats = {
    totalServers: games.reduce((sum, game) => sum + (game.servers || 0), 0),
    gamesTracked: data?.total ?? 0,
    totalPlayers: games.reduce((sum, game) => sum + (game.players || 0), 0),
    // ISO strings, so the latest one sorts last
    lastUpdate: games.map((game) => game.updated_at).sort().at(-1) ?? '',
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  }


  return (
    <div className={styles.pageContainer}>
        <header className={styles.gamesHeader}>
            <div className={styles.gamesHeader__title}>
                <h2>Find your perfect server</h2>
                <p>Thousands of servers online. Real-time data. Live players.</p>
            </div>

            <div className={styles.searchContainer}>
                <input 
                  type="text" 
                  className={styles.searchInput}
                  placeholder='Search...'
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
                <img src={searchIcon} alt="searchIcon" />
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statCard__label}>Total Servers</span>
                <div className={styles.value_container}>
                  <img src={driver}/>
                  <span className={styles.statCard__value}>{stats.totalServers.toLocaleString('en-US')}</span>
                </div>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statCard__label}>Games Tracked</span>
                <div className={styles.value_container}>
                  <img src={driver}/>
                  <span className={styles.statCard__value}>{stats.gamesTracked.toLocaleString('en-US')}</span>
                </div>
                
              </div>
              <div className={styles.statCard}>
                <span className={styles.statCard__label}>Total Players</span>
                <div className={styles.value_container}>
                  <img src={driver}/>
                  <span className={styles.statCard__value}>{stats.totalPlayers.toLocaleString('en-US')}</span>
                </div>
                
              </div>
              <div className={styles.statCard}>
                <span className={styles.statCard__label}>Last Update</span>
                <div className={styles.value_container}>
                  <img src={driver}/>
                  <span className={styles.statCard__value}>{stats.lastUpdate ? new Date(stats.lastUpdate).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</span>
                </div>
              </div>
            </div>
        </header>

        <main className={styles.mainContent}>
            <GamesTable searchTerm={searchTerm}/>
        </main>
    </div>
  )
}

export default Games