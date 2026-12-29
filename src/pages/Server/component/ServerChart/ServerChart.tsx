import type React from "react";
import { useMemo } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine,
    type TooltipContentProps,
} from "recharts";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { dayLabel, hourLabel, momentLabel } from "../timeLabels";
import styles from "./ServerChart.module.scss";

interface ChartPoint {
    time: string;
    [key: string]: string | number | null | undefined;
}

interface ServerChartProps {
    data: ChartPoint[];
    dataKey: string;
    lineColor?: string;
    timeRange: "24h" | "3d" | "7d" | "30d";
    forecast?: { time: string; players: number }[];
    showForecast?: boolean;
    onShowForecastChange?: (show: boolean) => void;
    // labels stand at local hours divisible by this number, 24 is midnight; the ones that do not fit are skipped evenly
    labelEveryHours?: number;
    // a vertical line at one of the points of data; time is the same text as in the point
    mark?: { time: string; label: string };
}

const FORECAST_COLOR = "#FF8A3D";
const HOUR_MS = 3_600_000;

const ms = (point: { time: string }) => new Date(point.time).getTime();

// Only the part after the last fact point: the forecast continues the online line and never covers it
function futureOf(data: ChartPoint[], forecast: { time: string; players: number }[] = []) {
    if (data.length < 2) return [];
    const last = ms(data[data.length - 1]);
    return forecast.filter((point) => ms(point) > last);
}

// Continues the chart with the same step, so the time axis stays even
function withForecast(data: ChartPoint[], forecast: { time: string; players: number }[], dataKey: string): ChartPoint[] {
    if (forecast.length === 0) return data;

    const step = ms(data[1]) - ms(data[0]);
    const byTime = new Map(forecast.map((point) => [ms(point), point.players]));
    const lastPoint = data[data.length - 1];
    // the dashed line starts where the online line ends
    const points = [...data.slice(0, -1), { ...lastPoint, forecast: lastPoint[dataKey] }];

    const end = ms(forecast[forecast.length - 1]);
    for (let time = ms(lastPoint) + step; time <= end; time += step) {
        // the line has one point per hour, the tooltip shows the forecast of the hour for every point in it
        const hourForecast = byTime.get(Math.floor(time / HOUR_MS) * HOUR_MS);
        points.push({ time: new Date(time).toISOString(), forecast: byTime.get(time), hourForecast });
    }
    return points;
}

export const ServerChart: React.FC<ServerChartProps> = ({
    data,
    dataKey,
    lineColor = "#E5FF9C",
    timeRange,
    forecast,
    showForecast = false,
    onShowForecastChange,
    labelEveryHours,
    mark,
}) => {
    const future = useMemo(() => futureOf(data ?? [], forecast), [data, forecast]);
    const canForecast = future.length > 0 && !!onShowForecastChange;
    const hasForecast = canForecast && showForecast;

    const formattedData = useMemo(() => {
        if (!data) return [];
        return withForecast(data, hasForecast ? forecast! : [], dataKey);
    }, [data, dataKey, forecast, hasForecast]);

    const ticks = useMemo(() => {
        if (!labelEveryHours) return undefined;
        const times = formattedData.map((point) => point.time);
        const even = times.filter((time) => new Date(time).getHours() % labelEveryHours === 0);
        // a few hours of data may have no such hour
        return even.length ? even : times;
    }, [formattedData, labelEveryHours]);

    // the label goes towards the middle of the chart, so it is not cut off at the edge
    const isMarkLate = !!mark && formattedData.findIndex((point) => point.time === mark.time) > formattedData.length / 2;

    const renderTooltip = ({ active, payload }: TooltipContentProps) => {
        if (active && payload && payload.length) {
            const { time, hourForecast } = payload[0].payload;
            const fact = payload.find((item) => item.dataKey === dataKey);
            return (
                <ChartTooltip label={momentLabel(time)}>
                    {fact?.value != null
                        ? <p style={{ color: lineColor }}>Players: {fact.value}</p>
                        : hourForecast === undefined && <p>No data</p>}
                    {hourForecast !== undefined && <p style={{ color: FORECAST_COLOR }}>Forecast: {hourForecast}</p>}
                </ChartTooltip>
            );
        }
        return null;
    };

    return (
        <>
        {canForecast && (
            <div className={styles.forecastBar}>
                <span className={styles.tag} style={{ color: lineColor }}>
                    <span className={styles.swatch} style={{ borderTop: `2px solid ${lineColor}` }} />Online
                </span>
                <button
                    type="button"
                    className={`${styles.tag} ${styles.forecastToggle}`}
                    aria-pressed={showForecast}
                    onClick={() => onShowForecastChange(!showForecast)}
                >
                    <span className={styles.swatch} style={{ borderTop: `2px dashed ${FORECAST_COLOR}` }} />Forecast
                </button>
            </div>
        )}
        <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={formattedData}
                    margin={{ top: mark ? 20 : 10, right: 10, left: -20, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id={`colorUv-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={lineColor} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
                        </linearGradient>
                    </defs>

                    <CartesianGrid 
                        strokeDasharray="3 3" 
                        stroke="rgba(255, 255, 255, 0.03)" 
                        vertical={false} 
                    />

                    <XAxis
                        // the tooltip finds a point by its axis value, and hour and day labels repeat
                        dataKey="time"
                        tickFormatter={(time) => timeRange === "24h" ? hourLabel(time) : dayLabel(time)}
                        stroke="rgba(255, 255, 255, 0.3)"
                        fontSize={11}
                        tickLine={false}
                        dy={10}
                        ticks={ticks}
                        interval={ticks ? "equidistantPreserveStart" : timeRange === "24h" ? 12 : "preserveEnd"}
                    />

                    <YAxis
                        stroke="rgba(255, 255, 255, 0.4)"
                        fontSize={11}
                        tickLine={false}
                        dx={-5}
                        domain={[0, 'auto']}
                        tickFormatter={(tick) => tick >= 10_000 ? `${tick / 1000}k` : tick}
                    />

                    <Tooltip content={renderTooltip} filterNull={false} />

                    {mark && (
                        <ReferenceLine
                            x={mark.time}
                            className={styles.mark}
                            label={({ viewBox }) => (
                                <text x={viewBox.x} y={viewBox.y - 6} textAnchor={isMarkLate ? "end" : "start"}>
                                    {mark.label}
                                </text>
                            )}
                        />
                    )}

                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke={lineColor}
                        strokeWidth={2}
                        // a single day between empty ones has no line to draw, the round cap shows it as a dot
                        strokeLinecap="round"
                        fillOpacity={1}
                        fill={`url(#colorUv-${dataKey})`}
                        dot={false}
                        activeDot={{ r: 4, strokeWidth: 0, fill: lineColor }}
                    />

                    {hasForecast && (
                        <Area
                            type="monotone"
                            dataKey="forecast"
                            stroke={FORECAST_COLOR}
                            strokeWidth={2}
                            strokeDasharray="5 4"
                            fill="none"
                            connectNulls
                            dot={false}
                            activeDot={{ r: 4, strokeWidth: 0, fill: FORECAST_COLOR }}
                        />
                    )}
                </AreaChart>
            </ResponsiveContainer>
        </div>
        </>
    );
};