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
} from "recharts";

interface ChartPoint {
    time: string;
    [key: string]: any;
}

interface ServerChartProps {
    data: ChartPoint[];
    dataKey: string;
    lineColor?: string;
    timeRange: "24h" | "3d" | "7d" | "30d";
    forecast?: { time: string; players: number }[];
    tickInterval?: number;
}

const FORECAST_COLOR = "#FF8A3D";
const HOUR_MS = 3_600_000;

// Adds the forecast to the points it overlaps and continues the chart with the same step, so the time axis stays even
function withForecast(data: ChartPoint[], forecast: { time: string; players: number }[]): ChartPoint[] {
    if (data.length < 2 || forecast.length === 0) return data;

    const ms = (point: { time: string }) => new Date(point.time).getTime();
    const step = ms(data[1]) - ms(data[0]);
    const byTime = new Map(forecast.map((point) => [ms(point), point.players]));
    // the line has one point per hour, the tooltip shows the forecast of the hour for every point in it
    const at = (time: number) => ({ forecast: byTime.get(time), hourForecast: byTime.get(Math.floor(time / HOUR_MS) * HOUR_MS) });
    const points = data.map((point) => ({ ...point, ...at(ms(point)) }));

    const end = ms(forecast[forecast.length - 1]);
    for (let time = ms(data[data.length - 1]) + step; time <= end; time += step) {
        points.push({ time: new Date(time).toISOString(), ...at(time) });
    }
    return points;
}

function axisLabel(time: string, timeRange: ServerChartProps["timeRange"]): string {
    const date = new Date(time);
    return timeRange === "24h"
        ? `${date.getHours()}h`
        : date.toLocaleDateString([], { day: '2-digit', month: '2-digit' });
}

export const ServerChart: React.FC<ServerChartProps> = ({
    data,
    dataKey,
    lineColor = "#E5FF9C",
    timeRange,
    forecast,
    tickInterval,
}) => {
    const formattedData = useMemo(() => {
        if (!data) return [];
        
        return withForecast(data, forecast ?? []).map((point) => {
            let value = point[dataKey];

            if (dataKey === "uptimeRatio" && value !== undefined && value !== null) {
                value = Math.round(value * 100);
            }

            return {
                ...point,
                displayTime: axisLabel(point.time, timeRange),
                [dataKey]: value,
            };
        });
    }, [data, dataKey, timeRange, forecast]);

    const hasForecast = !!forecast?.length;

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const { displayTime, time, hourForecast } = payload[0].payload;
            const fact = payload.find((item: { dataKey: string }) => item.dataKey === dataKey);
            return (
                <div style={{
                    background: "rgba(0, 0, 0, 0.85)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    backdropFilter: "blur(4px)"
                }}>
                    <p style={{ color: "rgba(255,255,255,0.5)", margin: 0, fontSize: "12px" }}>
                        {hasForecast
                            ? new Date(time).toLocaleString([], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
                            : displayTime}
                    </p>
                    {fact && fact.value != null && <p style={{ color: lineColor, margin: "2px 0 0 0", fontWeight: 600, fontSize: "14px" }}>
                        {dataKey === "uptimeRatio" ? "Uptime" : dataKey === "rank" ? "Rank" : "Players"}: 
                        {dataKey === "uptimeRatio" ? `${fact.value}%` : dataKey === "rank" ? `#${fact.value}` : fact.value}
                    </p>}
                    {hourForecast !== undefined && <p style={{ color: FORECAST_COLOR, margin: "2px 0 0 0", fontWeight: 600, fontSize: "14px" }}>
                        Forecast: {hourForecast}
                    </p>}
                </div>
            );
        }
        return null;
    };

    return (
        <>
        {hasForecast && (
            <div style={{ display: "flex", justifyContent: "center", gap: 20, color: "#87898A", fontSize: 12 }}>
                <span><span style={{ display: "inline-block", width: 20, borderTop: `2px solid ${lineColor}`, verticalAlign: "middle", marginRight: 6 }} />Online</span>
                <span><span style={{ display: "inline-block", width: 20, borderTop: `2px dashed ${FORECAST_COLOR}`, verticalAlign: "middle", marginRight: 6 }} />Forecast</span>
            </div>
        )}
        <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={formattedData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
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
                        // the tooltip finds a point by its axis value, and an hour label repeats once the forecast adds a day
                        dataKey={hasForecast ? "time" : "displayTime"}
                        tickFormatter={hasForecast ? (time) => axisLabel(time, timeRange) : undefined}
                        stroke="rgba(255, 255, 255, 0.3)"
                        fontSize={11}
                        tickLine={false}
                        dy={10}
                        interval={tickInterval ?? (timeRange === "24h" ? 12 : "preserveEnd")}
                    />

                    <YAxis
                        stroke="rgba(255, 255, 255, 0.4)"
                        fontSize={11}
                        tickLine={false}
                        dx={-5}
                        domain={dataKey === "uptimeRatio" ? [0, 100] : dataKey === "rank" ? [1, 'auto'] : [0, 'auto']}
                        reversed={dataKey === "rank"}
                        tickFormatter={(tick) => dataKey === "uptimeRatio" ? `${tick}%` : dataKey === "players" && tick >= 10_000 ? `${tick / 1000}k` : tick}
                    />

                    <Tooltip content={<CustomTooltip />} filterNull={!hasForecast} />

                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke={lineColor}
                        strokeWidth={2}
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