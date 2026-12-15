import type React from "react";
import { useParams } from "react-router-dom";
import { useGetGameByIdQuery } from "../../services/gamesApi";
import { useGetServersQuery } from "../../services/serverApi";
import styles from './GameServers.module.scss';
import { useState } from "react";
import { FilterInput } from "./components/FilterInput";
import { ServersTable } from "./components/ServersTable/ServersTable";
import { skipToken } from '@reduxjs/toolkit/query';
import { useDebounced } from "../../hooks/useDebounced";
import { errorText } from "../../services/errorText";

export const GameServers: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [page, setPage] = useState(1);

    const [sortBy, setSortBy] = useState('rank');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const [filters, setFilters] = useState({ search: '', location: '', map: '', address: '' });
    const debouncedFilters = useDebounced(filters);
    const isTyping = filters !== debouncedFilters;
    
    const [isOnline, setIsOnline] = useState<boolean | undefined>(undefined);
    const [isSecure, setIsSecure] = useState<boolean | undefined>(undefined);

    const handleSortChange = (newField: string, newOrder: 'asc' | 'desc') => {
        setSortBy(newField);
        setSortOrder(newOrder);
        setPage(1); 
    };

    const handleOnlineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIsOnline(e.target.checked ? true : undefined);
        setPage(1);
    };

    const handleSecureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIsSecure(e.target.checked ? true : undefined);
        setPage(1);
    }; 

    const handleFilterChange = (field: keyof typeof filters) => (val: string) => {
        setFilters(prev => ({ ...prev, [field]: val }));
        setPage(1);
    };

    const targetAppid = id ? Number(id) : null;

    const { data: game, isLoading: isGameLoading, error: gameError } = useGetGameByIdQuery(
        targetAppid !== null ? targetAppid : skipToken
    );

    const { currentData: serversData, isFetching: isServersFetching, error: serversError } = useGetServersQuery(
        targetAppid !== null && !isTyping ? {
            appid: targetAppid,
            page,
            limit: 15,
            sortBy,
            sortOrder,
            ...debouncedFilters,
            isOnline,
            isSecure
        } : skipToken
    );

    if (isGameLoading) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Loading game details...</div>;
    }

    if (gameError || !game) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{errorText(gameError, 'Error loading game data. Game not found.')}</div>;
    }

    const formattedServers = (serversData?.data || []).map(server => ({
        id: server.id,
        rank: server.rank || 0,
        name: server.name || "Unknown Server",
        players: `${server.players || 0}/${server.maxPlayers || 0}`,
        address: `${server.ip}:${server.gamePort}`,
        graphData: server.hourlyOnline || []
    }));

    return (
        <div className={styles.pageContainer}>
            <div className={styles.serversHeader}>
                <h1>{game.name} Game Servers</h1>
                <div className={styles.gridStats}>
                    <div className={styles.stat}>
                        <span className={styles.dot}></span>
                        <p>{(game.servers || 0).toLocaleString('en-US')} Servers</p>
                    </div>
                    <div className={styles.stat}>
                        <span className={styles.dot}></span>
                        <p>{(game.players || 0).toLocaleString('en-US')} Players</p>
                    </div>
                </div>
            </div>

            <div className={styles.filterCard}>
                <div className={styles.filterGrid}>
                    <FilterInput label="Search" placeholder="Search..." value={filters.search} onChange={handleFilterChange('search')} />
                    <FilterInput label="Location" placeholder="Region" value={filters.location} onChange={handleFilterChange('location')} />
                    <FilterInput label="Search by map" placeholder="Map" value={filters.map} onChange={handleFilterChange('map')} />
                    <FilterInput label="Address" placeholder="IP Address" value={filters.address} onChange={handleFilterChange('address')} />
                </div>
                <div className={styles.statusRow}>
                    <span className={styles.statusLabel}>Status</span>
                    <div className={styles.checkboxGroup}>
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={!!isOnline} 
                                onChange={handleOnlineChange} 
                            />
                            <span className={styles.customCheck}></span>
                            Is online
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={!!isSecure} 
                                onChange={handleSecureChange} 
                            />
                            <span className={styles.customCheck}></span>
                            Is secure
                        </label>
                    </div>
                </div>
            </div>

            {isTyping || isServersFetching ? (
                <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Updating servers list...</div>
            ) : serversError ? (
                <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{errorText(serversError, 'Failed to load servers. Please try again later.')}</div>
            ) : (
                <ServersTable 
                    serversList={formattedServers} 
                    totalCount={serversData?.total || 0}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    page={page}
                    onChangePage={setPage}
                    onChangeSort={handleSortChange}
                />
            )}
        </div>
    );
};