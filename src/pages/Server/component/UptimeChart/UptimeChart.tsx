import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { dayLabel, hourLabel, momentLabel } from "../timeLabels";
import { percent, type UptimePoint } from "./uptime";

const barColor = (ratio: number) => ratio >= 0.9 ? "#0CA65B" : ratio >= 0.5 ? "#D9A021" : "#E5484D";

export function UptimeChart({ points, byHour }: { points: UptimePoint[]; byHour: boolean }) {
    return (
        <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={points} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barCategoryGap={1}>
                    <CartesianGrid stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => byHour ? hourLabel(time) : dayLabel(time, "UTC")}
                        stroke="rgba(255, 255, 255, 0.3)"
                        fontSize={11}
                        tickLine={false}
                        dy={10}
                        interval="equidistantPreserveStart"
                    />
                    <YAxis
                        stroke="rgba(255, 255, 255, 0.4)"
                        fontSize={11}
                        tickLine={false}
                        domain={[0, 1]}
                        ticks={[0, 0.25, 0.5, 0.75, 1]}
                        tickFormatter={percent}
                    />
                    <Tooltip
                        filterNull={false}
                        cursor={{ fill: "rgba(255, 255, 255, 0.06)" }}
                        content={({ active, payload }) => {
                            const point = payload?.[0]?.payload as UptimePoint | undefined;
                            if (!active || !point) return null;
                            return (
                                <ChartTooltip label={byHour ? momentLabel(point.time) : dayLabel(point.time, "UTC")}>
                                    <p>{point.uptimeRatio === null ? "No data" : `Uptime: ${percent(point.uptimeRatio)}`}</p>
                                </ChartTooltip>
                            );
                        }}
                    />
                    {/* a zero keeps a thin mark, so it differs from a day without data */}
                    <Bar
                        dataKey="uptimeRatio"
                        maxBarSize={24}
                        radius={[4, 4, 0, 0]}
                        minPointSize={(value) => value == null ? 0 : 3}
                    >
                        {points.map((point) => (
                            <Cell key={point.time} fill={barColor(point.uptimeRatio ?? 0)} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
