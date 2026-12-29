import { useMemo, useState } from "react";
import { useGetGameChartQuery, useGetGameForecastQuery } from "../../../../services/gamesApi";
import { FULL_LIST, withoutPartialList } from "../../../../services/fullList";
import { POLLING } from "../../../../services/polling";
import { ChartCard } from "../../../Server/component/ChartCard/ChartCard";
import { ServerChart } from "../../../Server/component/ServerChart/ServerChart";
import styles from "./PlayersChart.module.scss";

const PERIODS = ["24h", "7d", "30d"] as const;
const DAY_MS = 24 * 3_600_000;

const ms = (point: { time: string }) => new Date(point.time).getTime();

const fullListDay = new Date(FULL_LIST.since).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function PlayersChart({ appid }: { appid: number }) {
    const [period, setPeriod] = useState<typeof PERIODS[number]>("24h");
    const [showForecast, setShowForecast] = useState(false);

    const { currentData: chart, isFetching, error } = useGetGameChartQuery({ appid, period }, POLLING);
    // An extra: without it, or when it fails, the chart shows only the history
    const { currentData: anyForecast } = useGetGameForecastQuery(appid, POLLING);
    const forecast = withoutPartialList(appid, anyForecast);

    // The last hour is empty until it is counted; the forecast has to start from a known point
    const points = useMemo(() => {
        const all = chart?.points ?? [];
        return all.slice(0, all.findLastIndex((point) => point.players !== null) + 1);
    }, [chart]);

    const forecastPoints = useMemo(() => {
        if (!points.length) return [];
        const end = ms(points[points.length - 1]) + (period === "24h" ? 1 : 7) * DAY_MS;
        return forecast?.points.filter((point) => ms(point) <= end);
    }, [forecast, points, period]);

    const fullListTime = appid === FULL_LIST.appid
        ? points.find((point) => ms(point) === new Date(FULL_LIST.since).getTime())?.time
        : undefined;

    return (
        <div className={styles.frame}>
            <ChartCard
                title="Players count"
                periods={PERIODS}
                period={period}
                onPeriodChange={setPeriod}
                isLoading={isFetching && !chart}
                error={chart ? undefined : error}
                emptyText="No player statistics available"
            >
                {points.length > 0 && (
                    <ServerChart
                        data={points}
                        dataKey="players"
                        timeRange={period}
                        forecast={forecastPoints}
                        showForecast={showForecast}
                        onShowForecastChange={setShowForecast}
                        labelEveryHours={period === "24h" ? 6 : 24}
                        mark={fullListTime ? { time: fullListTime, label: "Full list" } : undefined}
                    />
                )}
                {fullListTime && (
                    <p className={styles.fullListNote}>
                        Since {fullListDay} we get the full server list from Steam. Earlier numbers are lower because part of it was missing.
                    </p>
                )}
            </ChartCard>
        </div>
    );
}
