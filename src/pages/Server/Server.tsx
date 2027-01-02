import type React from "react";
import gameIcon from '../../img/svg/game.svg'
import mapIcon from '../../img/svg/map.svg'
import styles from './Server.module.scss'
import { useParams } from "react-router-dom";
import { useGetServerByIdQuery, useGetServerChartQuery, useGetServerRankChartQuery, useGetServerUptimeChartQuery, useGetServerForecastQuery, useGetServerFlagsQuery, useGetServerInsightsQuery } from "../../services/serverApi";
import { useGetGameByIdQuery } from "../../services/gamesApi";
import { withoutPartialList } from "../../services/fullList";
import type { ServerDetails } from "../../services/types/server.types";
import { POLLING } from "../../services/polling";
import { errorText, isNotFound } from "../../services/errorText";
import { usePageMeta } from "../../hooks/usePageMeta";
import { useServerText } from "../../hooks/useServerText";
import { useState } from "react";
import { CountryFlag } from "../../components/CountryFlag/CountryFlag";
import { BestTime } from "./component/BestTime/BestTime";
import { ChartCard } from "./component/ChartCard/ChartCard";
import { FavoriteButton } from "./component/FavoriteButton/FavoriteButton";
import { RankChart } from "./component/RankChart/RankChart";
import { dateText, OS_NAMES, timeAgo, topPercent } from "./component/serverFacts";
import { ServerChart } from "./component/ServerChart/ServerChart";
import { averageUptime, percent } from "./component/UptimeChart/uptime";
import { UptimeChart } from "./component/UptimeChart/UptimeChart";

const PERIODS = ["24h", "3d", "7d", "30d"] as const;
// rank is counted once a day, so one day would be a single point
const RANK_PERIODS = ["3d", "7d", "30d"] as const;
const DEFAULT_RANK_PERIOD = "7d";

const formatChange = (ratio: number) => ratio.toLocaleString("en-US", {
    style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero",
});

// Without the name of the game, when its request failed, the texts leave it out
const serverMeta = (server: ServerDetails, game?: string) => {
    const name = server.name?.trim() || `${server.ip}:${server.gamePort}`;
    const kind = game && `${/^[aeiou]/i.test(game) ? "an" : "a"} ${game} server`;
    return {
        title: `${name}: ${game ? `${game} ` : ""}Server Player History`,
        description: `Player history, rank and uptime of ${name}${kind ? `, ${kind}` : ""}. Updated every 15 minutes.`,
    };
};

function InfoRow({ label, hint, children }: { label: string; hint?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className={styles.infoRow}>
            <p className={styles.label}>{label}:</p>
            <div className={styles.value}>
                {children}
                {hint && <p className={styles.hint}>{hint}</p>}
            </div>
        </div>
    );
}

export const Server: React.FC = () => {

    const {id} = useParams<{id: string}>();
    const [showForecast, setShowForecast] = useState(false);
    const [onlinePeriod, setOnlinePeriod] = useState<typeof PERIODS[number]>("24h");
    const [rankPeriod, setRankPeriod] = useState<typeof RANK_PERIODS[number]>(DEFAULT_RANK_PERIOD);
    const [uptimePeriod, setUptimePeriod] = useState<typeof PERIODS[number]>("7d");

    const { currentData: server, isFetching, error } = useGetServerByIdQuery(id || '', POLLING);

    const { currentData: chartData, isFetching: isChartLoading, error: chartError } = useGetServerChartQuery(
        { id: id || '', period: onlinePeriod },
        { skip: !id, ...POLLING }
    );

    const { currentData: rankChartData, isFetching: isRankChartLoading, error: rankChartError } = useGetServerRankChartQuery(
        { id: id || '', period: rankPeriod },
        { skip: !id, ...POLLING }
    );

    const { currentData: uptimeChartData, isFetching: isUptimeLoading, error: uptimeChartError } = useGetServerUptimeChartQuery(
        { id: id || '', period: uptimePeriod },
        { skip: !id, ...POLLING }
    );
        
    const uptimeAverage = averageUptime(uptimeChartData?.points ?? []);

    // All are extras: without them, or when they fail, the page stays as it is
    const { currentData: anyForecast } = useGetServerForecastQuery(id || '', { skip: !id, ...POLLING });
    const { currentData: flags } = useGetServerFlagsQuery(id || '', { skip: !id, ...POLLING });
    const { currentData: insights } = useGetServerInsightsQuery(id || '', { skip: !id, ...POLLING });
    const passport = insights?.passport;
    const activeFlags = flags?.flags.filter((flag) => flag.active) ?? [];

    const {data: game, isLoading: isGameLoading} = useGetGameByIdQuery(server?.appid || 0, {
        skip: !server?.appid
    })

    usePageMeta(server ? serverMeta(server, game?.name) : isNotFound(error) ? { title: "Server not found", noindex: true } : {});

    const isLoading = (isFetching && !server) || isGameLoading;
    useServerText(isLoading);

    if (isLoading) {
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

    const { notCounted } = server;
    const forecast = withoutPartialList(server.appid, anyForecast);
    const hasRanks = !!rankChartData?.points?.some((point) => point.rank !== null);
    // Only the first period hides the card: after a click on another one its tabs are needed to get back
    const isRankHidden = !!notCounted && !!rankChartData && !hasRanks && rankPeriod === DEFAULT_RANK_PERIOD;

   return (
        <div className={styles.pageContainer}>
            <header className={styles.titleRow}>
                <FavoriteButton key={server.id} server={server}>
                    <h1 className={styles.serverTitle}>{server.name}</h1>
                </FavoriteButton>
            </header>

            {(notCounted || activeFlags.length > 0) && (
                <ul className={styles.flags}>
                    {notCounted && (
                        <li className={`${styles.flagSoft} ${styles.notCounted}`}>
                            <strong>Not counted in charts and rating</strong>
                            <span>{notCounted.reason}</span>
                            <span className={styles.notCountedNote}>
                                Checked by address, so it is a sign, not proof about this server.
                                Last seen {dateText(notCounted.lastSeenAt, "UTC")} (UTC).
                                Counted again from {dateText(notCounted.until, "UTC")} if it does not repeat.
                            </span>
                        </li>
                    )}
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
                        <h2 className={styles.analyticsTitle}>Server Analytics & Performance Metrics</h2>

                        <ChartCard
                            title="Players count"
                            note={notCounted && "As reported by the server. Not included in the game total."}
                            periods={PERIODS}
                            period={onlinePeriod}
                            onPeriodChange={setOnlinePeriod}
                            isLoading={isChartLoading && !chartData}
                            error={chartData ? undefined : chartError}
                            emptyText="No player statistics available"
                        >
                            {!!chartData?.points?.length && (
                                <ServerChart
                                    data={chartData.points}
                                    dataKey="players"
                                    timeRange={onlinePeriod === "24h" ? "24h" : "3d"}
                                    lineColor="#E5FF9C"
                                    forecast={forecast?.points}
                                    showForecast={showForecast}
                                    onShowForecastChange={setShowForecast}
                                />
                            )}
                        </ChartCard>

                        {!isRankHidden && (
                            <ChartCard
                                title="Server Rank"
                                periods={RANK_PERIODS}
                                period={rankPeriod}
                                onPeriodChange={setRankPeriod}
                                isLoading={isRankChartLoading && !rankChartData}
                                error={rankChartData ? undefined : rankChartError}
                                emptyText="No rank statistics available"
                            >
                                {hasRanks && <RankChart points={rankChartData!.points} />}
                            </ChartCard>
                        )}

                        <ChartCard
                            title="Server Uptime"
                            note={<>
                                Share of time with players
                                {uptimeAverage !== null && <span><strong>{percent(uptimeAverage)}</strong> average</span>}
                            </>}
                            periods={PERIODS}
                            period={uptimePeriod}
                            onPeriodChange={setUptimePeriod}
                            isLoading={isUptimeLoading && !uptimeChartData}
                            error={uptimeChartData ? undefined : uptimeChartError}
                            emptyText="No uptime statistics available"
                        >
                            {uptimeAverage !== null && (
                                <UptimeChart points={uptimeChartData!.points} byHour={uptimePeriod === "24h"} />
                            )}
                        </ChartCard>
                    </div>    

                    {/* it would advise when to join a server that is not counted */}
                    {insights?.activity && !notCounted && <BestTime activity={insights.activity} forecast={forecast?.points} />}
                </section>

                <div className={styles.side}>
                    <aside className={styles.serverInfo}>
                        <InfoRow
                            label="Rank"
                            hint={notCounted
                                ? `Not counted since ${dateText(notCounted.since, "UTC")}`
                                : !!server.rank && !!passport?.rankedServers
                                    && `Top ${topPercent(server.rank, passport.rankedServers)}% of ${game?.name ?? "the game"}`}
                        >
                            {notCounted ? "Not ranked" : server.rank ? `#${server.rank}` : "—"}
                        </InfoRow>
                        <InfoRow label="Player count">{server.players}/{server.maxPlayers}</InfoRow>
                        {typeof server.bots === "number" && <InfoRow label="Bots">{server.bots}</InfoRow>}
                        {typeof passport?.average7d === "number" && (
                            <InfoRow
                                label="Average, 7 days"
                                hint={!!passport.averagePrevious7d
                                    && `${formatChange(passport.average7d / passport.averagePrevious7d - 1)} to the week before`}
                            >
                                {passport.average7d.toLocaleString("en-US", { maximumFractionDigits: 1 })}
                            </InfoRow>
                        )}
                        {typeof passport?.record?.players === "number" && (
                            <InfoRow label="Record" hint={dateText(passport.record.day, "UTC")}>
                                {passport.record.players.toLocaleString("en-US")}
                            </InfoRow>
                        )}
                        <InfoRow label="Game Port"><CountryFlag code={server.country} />{server.ip}:{server.gamePort}</InfoRow>
                        <InfoRow label="Query Port"><CountryFlag code={server.country} />{server.ip}:{server.queryPort}</InfoRow>
                        <InfoRow label="Status">{server.isOnline ? "Online" : "Offline"}</InfoRow>
                        {OS_NAMES[server.os] && <InfoRow label="OS">{OS_NAMES[server.os]}</InfoRow>}
                        <InfoRow label="VAC">{server.isSecure ? "On" : "Off"}</InfoRow>
                        {passport?.trackedSince && <InfoRow label="Tracked since">{dateText(passport.trackedSince)}</InfoRow>}
                    </aside>

                    {!!insights?.details?.length && (
                        <aside className={styles.serverInfo}>
                            <h2 className={styles.detailsTitle}>{game?.name ?? "Game"} settings</h2>
                            {insights.details.map(({ key, label, value, time }) => (
                                <InfoRow key={key} label={label}>
                                    {time ? <time dateTime={time} title={new Date(time).toLocaleString()}>{timeAgo(time)}</time> : value}
                                </InfoRow>
                            ))}
                        </aside>
                    )}
                </div>
            </div>
        </div>
    );
}