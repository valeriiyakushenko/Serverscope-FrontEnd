import type React from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useGetGameByIdQuery, useGetGameForecastQuery } from "../../services/gamesApi";
import { useGetServersQuery } from "../../services/serverApi";
import styles from './GameServers.module.scss';
import { useEffect, useMemo, useState } from "react";
import { ServerChart } from "../Server/component/ServerChart/ServerChart";
import { formatOptions, parseOptions, REGIONS, type ListFilters } from "./components/ServerFilters/filterParams";
import { ServerFilters } from "./components/ServerFilters/ServerFilters";
import { NotCounted } from "./components/NotCounted/NotCounted";
import { PlacesTable } from "./components/PlacesTable/PlacesTable";
import { rowProps } from "./components/ServerRow/rowProps";
import { ServersTable } from "./components/ServersTable/ServersTable";
import { skipToken } from '@reduxjs/toolkit/query';
import { useDebounced } from "../../hooks/useDebounced";
import { useFavorites } from "../../hooks/useFavorites";
import { POLLING } from "../../services/polling";
import { errorText } from "../../services/errorText";

const FORECAST_DAYS = [1, 3, 7];
const SECTIONS = [
    { label: "Servers", value: "servers" },
    { label: "Maps", value: "maps" },
    { label: "Regions", value: "regions" },
] as const;
const PLACE_PERIODS = ["24h", "7d"] as const;
const PAGE_SIZE = 15;

// Limits of the API: a link with anything else opens the default list instead of an error
const SORT_FIELDS = ["rank", "name", "players"];
const MAX_PAGE = 1_000_000;
const MAX_FILTER_LENGTH = 128;

export const GameServers: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [showForecast, setShowForecast] = useState(false);
    const [forecastDays, setForecastDays] = useState(1);
    const [section, setSection] = useState<typeof SECTIONS[number]["value"]>("servers");
    const [placePeriod, setPlacePeriod] = useState<typeof PLACE_PERIODS[number]>("24h");

    // Filters, sorting and the page live in the address, so "Back" and a shared link open the same list
    const [params, setParams] = useSearchParams();
    const text = (name: string) => (params.get(name) ?? '').replaceAll('\0', '').slice(0, MAX_FILTER_LENGTH);

    const flag = (name: string) => params.get(name) === 'true' ? 'true' : '';
    const region = text('region');
    const filters: ListFilters = {
        search: text('search'),
        region: Object.hasOwn(REGIONS, region) ? region : '',
        map: text('map'),
        options: formatOptions(parseOptions(text('options'))),
        online: flag('online'),
        secure: flag('secure'),
    };
    const isTyping = useDebounced(filters.search) !== filters.search;

    const sortParam = params.get('sort') ?? '';
    const sortBy = SORT_FIELDS.includes(sortParam) ? sortParam : 'rank';
    const sortOrder = params.get('order') === 'desc' ? 'desc' : 'asc';
    const pageParam = Number(params.get('page'));
    const page = Number.isInteger(pageParam) && pageParam >= 1 && pageParam <= MAX_PAGE ? pageParam : 1;

    // An empty value leaves the address; any change except the page itself returns to the first page
    // Typing replaces the history entry, otherwise "Back" would go through every letter
    const updateParams = (changes: Partial<ListFilters> & Record<string, string>, replace = false) => setParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('page');
        Object.entries(changes).forEach(([name, value]) => value ? next.set(name, value) : next.delete(name));
        return next;
    }, { replace });

    const handleSortChange = (newField: string, newOrder: 'asc' | 'desc') => updateParams({ sort: newField, order: newOrder });

    const targetAppid = id ? Number(id) : null;

    const { currentData: game, isFetching: isGameFetching, error: gameError } = useGetGameByIdQuery(
        targetAppid !== null ? targetAppid : skipToken,
        POLLING
    );

    const { currentData: serversData, isFetching: isServersFetching, error: serversError } = useGetServersQuery(
        targetAppid !== null && !isTyping ? {
            appid: targetAppid,
            page,
            limit: PAGE_SIZE,
            sortBy,
            sortOrder,
            search: filters.search,
            region: filters.region,
            map: filters.map,
            options: filters.options,
            isOnline: !!filters.online || undefined,
            isSecure: !!filters.secure || undefined
        } : skipToken,
        POLLING
    );

    const { favorites, isLoading: isFavoritesLoading } = useFavorites();

    // The list may be shorter than the page in the link
    const lastPage = serversData?.totalPages;
    useEffect(() => {
        if (!lastPage || page <= lastPage) return;
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set('page', String(lastPage));
            return next;
        }, { replace: true });
    }, [lastPage, page, setParams]);

    // An extra: without it, or when it fails, the chart shows only the last 24 hours
    const { currentData: forecast } = useGetGameForecastQuery(targetAppid !== null ? targetAppid : skipToken, POLLING);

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

    if (isGameFetching && !game) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Loading game details...</div>;
    }

    if (!game) {
        return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{errorText(gameError, 'Error loading game data. Game not found.')}</div>;
    }

    // Favorites go first only in the default list and are not repeated on any of its pages.
    // With a filter or another sorting they stay in their places, with a star
    const isDefaultList = sortBy === 'rank' && sortOrder === 'asc' && !Object.values(filters).some(Boolean);
    const gameFavorites = favorites?.filter((server) => server.appid === game.appid) ?? [];
    const favoriteIds = new Set(gameFavorites.map((server) => server.id));
    const servers = serversData?.data ?? [];
    const listed = isDefaultList ? servers.filter((server) => !favoriteIds.has(server.id)) : servers;
    const pinned = isDefaultList && page === 1 ? gameFavorites : [];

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
                {game.notCounted && <NotCounted key={game.appid} game={game} notCounted={game.notCounted} />}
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
                    <ServerFilters appid={game.appid} filters={filters} onChange={updateParams} />

                    {isTyping || isFavoritesLoading || (isServersFetching && !serversData) ? (
                        <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Updating servers list...</div>
                    ) : serversError && !serversData ? (
                        <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>{errorText(serversError, 'Failed to load servers. Please try again later.')}</div>
                    ) : (
                        <ServersTable 
                            pinned={pinned.map((server) => ({ ...rowProps(server), isOffline: !server.isOnline, isFavorite: true }))}
                            serversList={listed.map((server) => ({ ...rowProps(server), isFavorite: favoriteIds.has(server.id) }))}
                            totalCount={serversData?.total || 0}
                            emptyText={servers.length
                                ? "All servers of this page are in your favorites, on the first page."
                                : filters.search && game.notCounted?.servers
                                ? <>No servers found.<br />Some servers that are not counted may be missing from the search.</>
                                : "No active servers found."}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            page={page}
                            pageSize={PAGE_SIZE}
                            onChangePage={(newPage) => updateParams({ page: newPage > 1 ? String(newPage) : '' })}
                            onChangeSort={handleSortChange}
                        />
                    )}
                </>
            )}
        </div>
    );
};