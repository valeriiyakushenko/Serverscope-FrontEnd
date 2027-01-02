import React, { useState } from "react"
import { useGetGamesQuery } from "../../services/gamesApi"
import styles from './GamesTable.module.scss'
import { GameRow } from "../GameRow/GameRow"
import { skipToken } from '@reduxjs/toolkit/query'
import { useDebounced } from '../../hooks/useDebounced'
import { useServerText } from '../../hooks/useServerText'
import { POLLING } from '../../services/polling'
import { errorText } from '../../services/errorText'
import arrow from '../../img/svg/arrow-right.svg'

interface GamesTableProps {
    searchTerm: string;
}

export const GamesTable: React.FC<GamesTableProps> = ({ searchTerm }) => {
    const [page, setPage] = useState(1);
    const [pageSearch, setPageSearch] = useState(searchTerm);
    const [sortBy, setSortBy] = useState('players');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // A new search text starts from the first page
    if (pageSearch !== searchTerm) {
        setPageSearch(searchTerm);
        setPage(1);
    }

    const search = useDebounced(searchTerm);
    const isTyping = search !== searchTerm;

    const { currentData: data, isFetching, error } = useGetGamesQuery(
        isTyping ? skipToken : { page, sortBy, sortOrder, search },
        POLLING
    );

    const isLoading = isTyping || (isFetching && !data);
    useServerText(isLoading);

    if (isLoading) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center', fontSize: '18px' }}>Loading real-time data...</div>;
    }

    if (error && !data) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center', fontSize: '18px' }}>{errorText(error, 'Failed to load games. Please try again later.')}</div>;
    }

    if (!data || !data.gamesList || data.gamesList.length === 0) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center', fontSize: '18px' }}>No games found matching your criteria.</div>;
    }

    const totalPages = Math.ceil(data.total / data.limit);

    const handleSort = (field: string) => {
        if (sortBy === field) {
            setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder(field === 'name' ? 'asc' : 'desc');
        }
        setPage(1);
    };

    const getArrowStyle = (field: string) => {
        if (sortBy !== field) return { transform: 'none', opacity: 0.3, transition: 'transform 0.2s, opacity 0.2s' };
        
        const rotation = sortOrder === 'desc' ? 'rotate(90deg)' : 'rotate(270deg)';
        return {
            transform: rotation,
            color: '#C9FE37',
            transition: 'transform 0.2s'
        };
    };

    return (
        <div className={styles.container}>
            <div className={styles.table}>
                <div className={styles.header}>
                    <div className={styles.header__section} onClick={() => handleSort('name')}>
                        Games
                        <img src={arrow} alt="arrow" style={getArrowStyle('name')} />
                    </div>
                    
                    <div></div> 
                    <div></div>

                    <div className={styles.header__section} onClick={() => handleSort('servers')}>
                        <span>Servers<span className={styles.online}> Online</span></span>
                        <img src={arrow} alt="arrow" style={getArrowStyle('servers')} />
                    </div>
                    
                    <div className={styles.header__section} onClick={() => handleSort('players')}>
                        <span>Players<span className={styles.online}> Online</span></span>
                        <img src={arrow} alt="arrow" style={getArrowStyle('players')} />
                    </div>
                </div>

                <div className={styles.tableBody}>
                    {data.gamesList.map((game) => (
                        <GameRow 
                            key={game.id} 
                            appid={game.appid}
                            id={game.id}
                            name={game.name}
                            servers={game.servers}
                            players={game.players}
                            image={game.image_link || ''}
                            graphData={game.hourly_online || []}
                        />
                    ))}
                </div>
            </div>

            {data.total > 0 && (
                <div className={styles.pagination}>
                    <div className={styles.pagination__control}>
                        <button 
                            className={styles.navBtn} 
                            onClick={() => setPage(p => p - 1)} 
                            disabled={page === 1}
                        > ‹ </button>
                        
                        <span className={styles.range}>
                            {(page - 1) * data.limit + 1}-{Math.min(page * data.limit, data.total)}
                        </span>

                        <button 
                            className={styles.navBtn} 
                            onClick={() => setPage(p => p + 1)}
                            disabled={page >= totalPages}
                        > › </button>
                    </div>
                    
                    <span className={styles.total}>{data.total.toLocaleString('en-US')}</span>
                </div>
            )}          
        </div>
    );
};