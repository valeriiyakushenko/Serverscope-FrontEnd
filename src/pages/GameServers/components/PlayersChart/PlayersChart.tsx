import { useMemo, useState } from "react";
import { useGetGameChartQuery, useGetGameForecastQuery } from "../../../../services/gamesApi";
import { POLLING } from "../../../../services/polling";
import { ChartCard } from "../../../Server/component/ChartCard/ChartCard";
import { ServerChart } from "../../../Server/component/ServerChart/ServerChart";
import styles from "./PlayersChart.module.scss";

const PERIODS = ["24h", "7d", "30d"] as const;
const DAY_MS = 24 * 3_600_000;

const ms = (point: { time: string }) => new Date(point.time).getTime();

export function PlayersChart({ appid }: { appid: number }) {
    const [period, setPeriod] = useState<typeof PERIODS[number]>("24h");
    const [showForecast, setShowForecast] = useState(false);

    const { currentData: chart, isFetching, error } = useGetGameChartQuery({ appid, period }, POLLING);
    // An extra: without it, or when it fails, the chart shows only the history
    const { currentData: forecast } = useGetGameForecastQuery(appid, POLLING);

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
                    />
                )}
            </ChartCard>
        </div>
    );
}
