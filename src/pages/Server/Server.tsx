import type React from "react";
import gameIcon from '../../img/svg/game.svg'
import mapIcon from '../../img/svg/map.svg'
import styles from './Server.module.scss'
import { useParams } from "react-router-dom";
import { useGetServerByIdQuery, useGetServerChartQuery, useGetServerRankChartQuery, useGetServerUptimeChartQuery, useGetServerForecastQuery, useGetServerFlagsQuery } from "../../services/serverApi";
import { useGetGameByIdQuery } from "../../services/gamesApi";
import { POLLING } from "../../services/polling";
import { errorText } from "../../services/errorText";
import { useState } from "react";
import { CountryFlag } from "../../components/CountryFlag/CountryFlag";
import { ServerChart } from "./component/ServerChart/ServerChart";

const PERIOD_TABS = [
    { label: "1D", value: "24h" },
    { label: "3D", value: "3d" },
    { label: "7D", value: "7d" },
    { label: "30D", value: "30d" },
] as const;

// change of the average online against the week before, in percent
const formatChange = (percent: number) => (percent / 100).toLocaleString("en-US", {
    style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero",
});

export const Server: React.FC = () => {

    const {id} = useParams<{id: string}>();
    const [showForecast, setShowForecast] = useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState<"24h" | "3d" | "7d" | "30d">("24h");

    // rank is counted once a day, so one day would be a single point
    const rankPeriod = selectedPeriod === "24h" ? "3d" : selectedPeriod;

    const { currentData: server, isFetching, error } = useGetServerByIdQuery(id || '', POLLING);

    const { currentData: chartData, isFetching: isChartLoading, error: chartError } = useGetServerChartQuery(
        { id: id || '', period: selectedPeriod },
        { skip: !id, ...POLLING }
    );

    const { currentData: rankChartData, isFetching: isRankChartLoading, error: rankChartError } = useGetServerRankChartQuery(
        { id: id || '', period: rankPeriod },
        { skip: !id, ...POLLING }
    );

    const { currentData: uptimeChartData, isFetching: isUptimeLoading, error: uptimeChartError } = useGetServerUptimeChartQuery(
        { id: id || '', period: selectedPeriod },
        { skip: !id, ...POLLING }
    );
        
    // Both are extras: without them, or when they fail, the page stays as it is
    const { currentData: forecast } = useGetServerForecastQuery(id || '', { skip: !id, ...POLLING });
    const { currentData: flags } = useGetServerFlagsQuery(id || '', { skip: !id, ...POLLING });
    const activeFlags = flags?.flags.filter((flag) => flag.active) ?? [];

    const {data: game, isLoading: isGameLoading} = useGetGameByIdQuery(server?.appid || 0, {
        skip: !server?.appid
    })

    if ((isFetching && !server) || isGameLoading) {
        return (
            <div className={styles.centerContainer}>
                <div className={styles.loader}>Loading server details...</div>
            </div>
        )
    }

    if (!server) {
        return (
            <div className={styles.centerContainer}>
                <div className={styles.error}>{errorText(error, 'Server not found or API error.')}</div>
            </div>
        );
    }

   return (
        <div className={styles.pageContainer}>
            <header className={styles.header}>
                <h1 className={styles.serverTitle}>{server.name}</h1>
            </header>

            {activeFlags.length > 0 && (
                <ul className={styles.flags}>
                    {activeFlags.map((flag) => (
                        <li key={flag.rule} className={flag.class === 'hard' ? styles.flagHard : styles.flagSoft}>
                            <strong>{flag.class === 'hard' ? 'Suspected fake players' : 'Unusual online'}</strong>
                            <span>{flag.reason}</span>
                            <span className={styles.flagDays}>Last seen {flag.days[0]} (UTC), {flag.days.length} of the last 7 days</span>
                        </li>
                    ))}
                </ul>
            )}

            <div className={styles.statsGrid}>
                <div className={styles.statsCard}>
                    <div className={styles.header}>
                        <img src={gameIcon} alt="gameIcon" />
                        <p className={styles.title}>GAME</p>
                    </div>
                    <h3 className={styles.name}>{game?.name || "Unknown game"}</h3>
                    <p className={styles.description}>{server.players}/{server.maxPlayers} players</p>
                </div>

                <div className={styles.statsCard}>
                    <div className={styles.header}>
                        <img src={mapIcon} alt="mapIcon" />
                        <p className={styles.title}>MAP</p>
                    </div>
                    <h3 className={styles.name}>{server?.map || "No map 👀"}</h3>
                    <p className={styles.description}>Current map</p>
                </div>
            </div>

            <div className={styles.mainContent}>
                <section className={styles.analytics}>
                    <div className={styles.analyticsCard}>
                        <div className={styles.analyticsHeader}>
                            <h2 className={styles.analyticsTitle}>Server Analytics & Performance Metrics</h2>
                            
                            <div className={styles.periodTabs}>
                                {PERIOD_TABS.map((tab) => (
                                    <button
                                        key={tab.label}
                                        className={`${styles.tabButton} ${selectedPeriod === tab.value ? styles.activeTab : ""}`}
                                        onClick={() => setSelectedPeriod(tab.value)}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className={styles.chartWrapper}>
                            <h3 className={styles.chartTitle}>Players count</h3>
                            {isChartLoading && !chartData ? (
                                <div className={styles.chartLoader}>Loading chart...</div>
                            ) : chartError && !chartData ? (
                                <div className={styles.chartError}>{errorText(chartError, 'Failed to load the chart. Please try again later.')}</div>
                            ) : chartData?.points && chartData.points.length > 0 ? (
                                <ServerChart 
                                    data={chartData.points} 
                                    dataKey="players" 
                                    timeRange={selectedPeriod === "24h" ? "24h" : "3d"}
                                    lineColor="#E5FF9C"
                                    forecast={forecast?.points}
                                    showForecast={showForecast}
                                    onShowForecastChange={setShowForecast}
                                />
                            ) : (
                                <div className={styles.chartError}>No player statistics available</div>
                            )}
                        </div>

                        <div className={styles.chartWrapper}>
                            <h3 className={styles.chartTitle}>Server Rank{rankPeriod !== selectedPeriod && " (last 3 days)"}</h3>
                            {isRankChartLoading && !rankChartData ? (
                                <div className={styles.chartLoader}>Loading chart...</div>
                            ) : rankChartError && !rankChartData ? (
                                <div className={styles.chartError}>{errorText(rankChartError, 'Failed to load the chart. Please try again later.')}</div>
                            ) : rankChartData?.points?.some((point) => point.rank !== null) ? (
                                <ServerChart 
                                    data={rankChartData.points} 
                                    dataKey="rank"
                                    timeRange={rankPeriod}
                                    lineColor="#4FACFE"
                                />
                            ) : (
                                <div className={styles.chartError}>No rank statistics available</div>
                            )}
                        </div>

                        <div className={styles.chartWrapper}>
                            <h3 className={styles.chartTitle}>Server Uptime</h3>
                            {isUptimeLoading && !uptimeChartData ? (
                                <div className={styles.chartLoader}>Loading uptime chart...</div>
                            ) : uptimeChartError && !uptimeChartData ? (
                                <div className={styles.chartError}>{errorText(uptimeChartError, 'Failed to load the chart. Please try again later.')}</div>
                            ) : uptimeChartData?.points && uptimeChartData.points.length > 0 ? (
                                <ServerChart 
                                    data={uptimeChartData.points} 
                                    dataKey="uptimeRatio"
                                    timeRange={selectedPeriod}
                                    lineColor="#00E676"
                                />
                            ) : (
                                <div className={styles.chartError}>No uptime statistics available</div>
                            )}
                        </div>
                    </div>    
                </section>

                <aside className={styles.serverInfo}>
                    <div className={styles.infoRow}>
                        <p className={styles.label}>Rank:</p>
                        <p className={styles.value}>{server.rank ? `#${server.rank}` : "—"}</p>
                    </div>
                    <div className={styles.infoRow}>
                        <p className={styles.label}>Player count:</p>
                        <p className={styles.value}>{server.players}/{server.maxPlayers}</p>
                    </div>
                    <div className={styles.infoRow}>
                        <p className={styles.label}>Game Port:</p>
                        <p className={styles.value}><CountryFlag code={server.country} />{server.ip}:{server.gamePort}</p>
                    </div>
                    <div className={styles.infoRow}>
                        <p className={styles.label}>Query Port:</p>
                        <p className={styles.value}><CountryFlag code={server.country} />{server.ip}:{server.queryPort}</p>
                    </div>
                    <div className={styles.infoRow}>
                        <p className={styles.label}>Status:</p>
                        <p className={styles.value_status}>{server.isOnline ? "Online" : "Offline"}</p>
                    </div>
                     <div className={styles.infoRow}>
                        <p className={styles.label}>Popularity:</p>
                        <p className={styles.value}>{formatChange(server.popularity ?? 0)}</p>
                    </div>
                    <div className={styles.infoRow}>
                        <p className={styles.label}>Stability:</p>
                        <p className={styles.value}>{Math.round((server.stability ?? 0) * 100)}%</p>
                    </div>
                </aside>
            </div>
        </div>
    );
}