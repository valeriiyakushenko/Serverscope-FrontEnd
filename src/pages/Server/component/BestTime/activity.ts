import type { ActivityCell } from "../../../../services/types/server.types";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const WEEK_HOURS = 7 * 24;

// Minutes that the visitor's clock is ahead of UTC
export const visitorOffset = () => -new Date().getTimezoneOffset();

// Players by the visitor's weekday and hour; null is an hour without data.
// In a zone with half an hour (India) a cell starts at half past, see hourRange
export function toLocalWeek(cells: ActivityCell[], offset: number): (number | null)[][] {
    const week = DAYS.map(() => new Array<number | null>(24).fill(null));
    for (const { day, hour, players } of cells) {
        const slot = ((day - 1) * 24 + hour + Math.floor(offset / 60) + WEEK_HOURS) % WEEK_HOURS;
        week[Math.floor(slot / 24)][slot % 24] = players;
    }
    return week;
}

export function busiestHour(week: (number | null)[][]) {
    let best = { day: 0, hour: 0, players: 0 };
    week.forEach((hours, day) => hours.forEach((players, hour) => {
        if (players !== null && players > best.players) best = { day, hour, players };
    }));
    return best;
}

export function hourRange(hour: number, offset: number) {
    const minutes = String(((offset % 60) + 60) % 60).padStart(2, "0");
    const clock = (h: number) => `${String(h % 24).padStart(2, "0")}:${minutes}`;
    return `${clock(hour)}–${clock(hour + 1)}`;
}

export function zoneName(offset: number) {
    const minutes = Math.abs(offset);
    const rest = minutes % 60;
    return `UTC${offset < 0 ? "−" : "+"}${Math.floor(minutes / 60)}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

// The forecast starts at midnight UTC, so some of its hours have already passed
export function expectedPeak(points: { time: string; players: number }[], now = Date.now()) {
    const future = points.filter((point) => new Date(point.time).getTime() > now);
    return future.length ? future.reduce((best, point) => (point.players > best.players ? point : best)) : null;
}
