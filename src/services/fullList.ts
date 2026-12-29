import type { Forecast } from "./types/server.types";

// The game whose server list became complete, and since when
export const FULL_LIST = {
    appid: 730,
    since: "2026-12-29T23:00:00Z", // the first whole hour with the full list
    forecastSince: "2026-12-30T00:00:00Z", // forecasts made earlier are based on the partial list and are too low
};

export function withoutPartialList(appid: number, forecast?: Forecast) {
    const isPartial = appid === FULL_LIST.appid && !!forecast?.madeAt
        && new Date(forecast.madeAt).getTime() < new Date(FULL_LIST.forecastSince).getTime();
    return isPartial ? undefined : forecast;
}
