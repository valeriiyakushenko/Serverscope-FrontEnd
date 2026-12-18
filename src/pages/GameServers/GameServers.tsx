import type React from "react";
import { useParams } from "react-router-dom";
import { useGetGameByIdQuery, useGetGameForecastQuery } from "../../services/gamesApi";
import { useGetServersQuery } from "../../services/serverApi";
import styles from './GameServers.module.scss';
import { useMemo, useState } from "react";
import { FilterInput } from "./components/FilterInput";
import { ServerChart } from "../Server/component/ServerChart/ServerChart";
import { PlacesTable } from "./components/PlacesTable/PlacesTable";
import { ServersTable } from "./components/ServersTable/ServersTable";
import { skipToken } from '@reduxjs/toolkit/query';
import { useDebounced } from "../../hooks/useDebounced";
import { errorText } from "../../services/errorText";

const FORECAST_DAYS = [1, 3, 7];
const SECTIONS = [
    { label: "Servers", value: "servers" },
    { label: "Maps", value: "maps" },
    { label: "Regions", value: "regions" },
] as const;
const PLACE_PERIODS = ["24h", "7d"] as const;

export const GameServers: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [page, setPage] = useState(1);
    const [showForecast, setShowForecast] = useState(false);
    const [forecastDays, setForecastDays] = useState(1);
    const [section, setSection] = useState<typeof SECTIONS[number]["value"]>("servers");
    const [placePeriod, setPlacePeriod] = useState<typeof PLACE_PERIODS[number]>("24h");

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

    // An extra: without it, or when it fails, the chart shows only the last 24 hours
    const { currentData: forecast } = useGetGameForecastQuery(targetAppid !== null ? targetAppid : skipToken);

    // shortcut: hourly_online comes without times, only as "24 whole hours before the update"; it can be an hour off
    // for the few minutes between the collection at :00 and the rollup. Use a game chart route once the site has one
    const hourlyPoints = useMemo(() => {
        if (!game?.hourly_online) return [];
        const hour = 3_600_000;
        const end = Math.floor(new Date(game.updated_at).getTime() / hour) * hour;
        return game.hourly_online.map((players, i, all) => ({
            time: new Date(end - (all.length - i) * hour).toISOString(),
            players,
        }));
    }, [game]);

    // The fact is always the last 24 hours, the tabs choose how many days of the forecast follow it
    const days = showForecast ? forecastDays : 1;
    const forecastPoints = useMemo(() => {
        const last = hourlyPoints[hourlyPoints.length - 1];
        if (!last) return [];
        const end = new Date(last.time).getTime() + days * 24 * 3_600_000;
        return forecast?.points.filter((point) => new Date(point.time).getTime() <= end);
    }, [forecast, hourlyPoints, days]);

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
        country: server.country,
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

            {hourlyPoints.length > 0 && (
                <div className={styles.chartCard}>
                    <div className={styles.chartHeader}>
                        <h2>Players count</h2>
                        {!!forecast?.points.length && (
                            <div className={styles.periodTabs}>
                                {FORECAST_DAYS.map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className={days === value ? styles.activeTab : undefined}
                                        aria-pressed={days === value}
                                        disabled={!showForecast && value !== 1}
                                        title={!showForecast && value !== 1 ? "Turn on the forecast first" : undefined}
                                        onClick={() => setForecastDays(value)}
                                    >
                                        {value}D
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <ServerChart
                        data={hourlyPoints}
                        dataKey="players"
                        timeRange={days === 1 ? "24h" : "7d"}
                        forecast={forecastPoints}
                        showForecast={showForecast}
                        onShowForecastChange={setShowForecast}
                        tickInterval={days === 1 ? 5 : 23}
                    />
                </div>
            )}

            <div className={styles.sectionBar}>
                <div className={styles.periodTabs}>
                    {SECTIONS.map(({ label, value }) => (
                        <button
                            key={value}
                            type="button"
                            className={section === value ? styles.activeTab : undefined}
                            aria-pressed={section === value}
                            onClick={() => setSection(value)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                {section !== "servers" && (
                    <div className={styles.periodTabs}>
                        {PLACE_PERIODS.map((value) => (
                            <button
                                key={value}
                                type="button"
                                className={placePeriod === value ? styles.activeTab : undefined}
                                aria-pressed={placePeriod === value}
                                onClick={() => setPlacePeriod(value)}
                            >
                                {value}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {section !== "servers" ? (
                <PlacesTable appid={game.appid} place={section} period={placePeriod} />
            ) : (
                <>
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
                </>
            )}
        </div>
    );
};