import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { dayLabel } from "../timeLabels";

interface RankPoint {
    time: string;
    rank: number | null;
}

const COLOR = "#4FACFE";

// 1 at the top, then round steps down to the worst rank: 1, 2, 3 or 1, 20, 40, 60
function rankTicks(worst: number): number[] {
    const rough = Math.max(worst, 3) / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = Math.max(1, [1, 2, 5, 10].find((m) => m * power >= rough)! * power);
    const ticks = [1];
    for (let tick = step === 1 ? 2 : step; ; tick += step) {
        ticks.push(tick);
        if (tick >= Math.max(worst, 3)) return ticks;
    }
}

export function RankChart({ points }: { points: RankPoint[] }) {
    const ticks = rankTicks(Math.max(...points.map((point) => point.rank ?? 1)));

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
                        dx={-5}
                        reversed
                        domain={[1, ticks[ticks.length - 1]]}
                        ticks={ticks}
                        interval={0}
                        tickFormatter={(tick) => tick >= 10_000 ? `${tick / 1000}k` : tick}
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
