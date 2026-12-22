import type React from "react";
import { useGetGamePlacesQuery } from "../../../../services/gamesApi";
import { POLLING } from "../../../../services/polling";
import { errorText } from "../../../../services/errorText";
import styles from "./PlacesTable.module.scss";

// Steam region codes
const REGIONS: Record<number, string> = {
    [-1]: "Not specified",
    0: "US East",
    1: "US West",
    2: "South America",
    3: "Europe",
    4: "Asia",
    5: "Australia",
    6: "Middle East",
    7: "Africa",
    255: "World",
};

interface PlacesTableProps {
    appid: number;
    place: "maps" | "regions";
    period: "24h" | "7d";
}

// An average below 10 keeps one digit, so a rarely played map does not turn into 0
const average = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: value < 10 ? 1 : 0 });

const since = (from: string) => new Date(from).toLocaleString("en-GB", {
    day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "UTC",
});

export const PlacesTable: React.FC<PlacesTableProps> = ({ appid, place, period }) => {
    const { currentData, isFetching, error } = useGetGamePlacesQuery({ appid, place, period }, POLLING);

    if (isFetching && !currentData) return <div className={styles.message}>Loading {place}...</div>;
    if (error && !currentData) return <div className={styles.message}>{errorText(error, `Failed to load ${place}. Please try again later.`)}</div>;
    if (!currentData?.from) return <div className={styles.message}>No data for this period yet</div>;

    return (
        <div className={styles.card}>
            <p className={styles.note}>
                {place === "maps" && "Top 20 maps. "}
                Hourly data since {since(currentData.from)} UTC. Servers are counted while they have players.
            </p>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th scope="col">{place === "maps" ? "Map" : "Region"}</th>
                        <th scope="col">Avg. players</th>
                        <th scope="col">Avg. servers</th>
                        <th scope="col">Peak players</th>
                    </tr>
                </thead>
                <tbody>
                    {currentData.data.map((row) => (
                        <tr key={row.map ?? row.region}>
                            <td>
                                {row.region === undefined
                                    ? row.map || "Not reported"
                                    : REGIONS[row.region] ?? `Unknown (code ${row.region})`}
                            </td>
                            <td>{average(row.players)}</td>
                            <td>{average(row.servers)}</td>
                            <td>{row.peakPlayers.toLocaleString("en-US")}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
