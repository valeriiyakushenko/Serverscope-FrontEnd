// Steam sends one letter; an unknown one is not shown
export const OS_NAMES: Record<string, string> = { l: "Linux", w: "Windows", m: "macOS", o: "macOS" };

// Rounded up, so the first server is in the top 1%, not in the top 0%
export const topPercent = (rank: number, rankedServers: number) =>
    Math.min(100, Math.ceil(rank / rankedServers * 100));

export const dateText = (time: string, timeZone?: "UTC") =>
    new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });

const UNITS = [["day", 86_400_000], ["hour", 3_600_000], ["minute", 60_000]] as const;

export function timeAgo(time: string, now = Date.now()) {
    const passed = new Date(time).getTime() - now;
    const [unit, size] = UNITS.find(([, ms]) => Math.abs(passed) >= ms) ?? UNITS[2];
    return new Intl.RelativeTimeFormat("en").format(Math.trunc(passed / size), unit);
}
