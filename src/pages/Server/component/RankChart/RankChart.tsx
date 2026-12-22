import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { dayLabel } from "../timeLabels";
import { rankAxis } from "./rankAxis";

interface RankPoint {
    time: string;
    rank: number | null;
}

const COLOR = "#4FACFE";

export function RankChart({ points }: { points: RankPoint[] }) {
    const { domain, ticks } = rankAxis(points.flatMap((point) => point.rank ?? []));

    // a day between empty ones has no line to draw
    const isAlone = (i: number) =>
        points[i]?.rank != null && points[i - 1]?.rank == null && points[i + 1]?.rank == null;

    return (
        <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => dayLabel(time, "UTC")}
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
                        // room for five digits
                        tickSize={2}
                        reversed
                        domain={domain}
                        ticks={ticks}
                        interval={0}
                    />
                    <Tooltip
                        filterNull={false}
                        content={({ active, payload }) => {
                            const point = payload?.[0]?.payload as RankPoint | undefined;
                            if (!active || !point) return null;
                            return (
                                <ChartTooltip label={dayLabel(point.time, "UTC")}>
                                    <p>{point.rank === null ? "No data" : `Rank: #${point.rank}`}</p>
                                </ChartTooltip>
                            );
                        }}
                    />
                    <Line
                        type="step"
                        dataKey="rank"
                        stroke={COLOR}
                        strokeWidth={2}
                        dot={({ cx, cy, index }) =>
                            isAlone(index) ? <circle key={index} cx={cx} cy={cy} r={4} fill={COLOR} /> : <g key={index} />
                        }
                        activeDot={{ r: 4, strokeWidth: 0, fill: COLOR }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
