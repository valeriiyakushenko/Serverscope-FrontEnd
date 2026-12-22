export interface UptimePoint {
    time: string;
    uptimeRatio: number | null; // null: no data for this day or hour, not zero
}

// One digit, so 99.6 % does not turn into 100 %
export const percent = (ratio: number) =>
    ratio.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 1 });

export function averageUptime(points: UptimePoint[]): number | null {
    const known = points.flatMap((point) => point.uptimeRatio ?? []);
    return known.length ? known.reduce((sum, ratio) => sum + ratio, 0) / known.length : null;
}
