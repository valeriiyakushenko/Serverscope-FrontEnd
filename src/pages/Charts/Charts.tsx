import type React from "react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGetFastGrowingQuery } from "../../services/gamesApi";
import { errorText } from "../../services/errorText";
import type { FastGrowingGame } from "../../services/types/game.type";
import page from "../GameServers/GameServers.module.scss";
import places from "../GameServers/components/PlacesTable/PlacesTable.module.scss";
import styles from "./Charts.module.scss";

const TOP = 5;

// An average below 10 keeps one digit, as in the Maps and Regions tables
const average = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: value < 10 ? 1 : 0 });

const day = (time: string) => new Date(time).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

const GameCard: React.FC<{ game: FastGrowingGame; short?: boolean }> = ({ game, short = false }) => {
    const [showAll, setShowAll] = useState(false);
    const rows = short && !showAll ? game.data.slice(0, TOP) : game.data;

    return (
        <section className={`${places.card} ${styles.card}`}>
            <h2>{game.name}</h2>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Server</th>
                        <th scope="col">Before → now</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((server) => (
                        <tr key={server.id}>
                            <td>{server.place}</td>
                            <td><Link to={`/servers/${server.id}`}>{server.name || `${server.ip}:${server.gamePort}`}</Link></td>
                            <td>
                                {server.previousAveragePlayers === 0
                                    ? <span className={styles.new}>new</span>
                                    : <span className={styles.before}>{average(server.previousAveragePlayers)}</span>}
                                {" → "}
                                <strong>{average(server.averagePlayers)}</strong>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {short && game.data.length > TOP && (
                <button type="button" className={styles.showAll} aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
                    {showAll ? `Show top ${TOP}` : `Show all ${game.data.length}`}
                </button>
            )}
        </section>
    );
};

// Design draft with two layouts: /charts has a game switch, /charts?variant=b lists all games. Keep one
const Content: React.FC = () => {
    const [params, setParams] = useSearchParams();
    const { currentData, isFetching, error } = useGetFastGrowingQuery();

    if (isFetching) return <div className={places.message}>Loading fast growing servers...</div>;
    if (error) return <div className={places.message}>{errorText(error, "Failed to load fast growing servers. Please try again later.")}</div>;
    if (!currentData?.calculatedAt) return <div className={places.message}>The list has not been calculated yet. It is updated once a day.</div>;

    const { calculatedAt, games } = currentData;
    const selected = games.find((game) => String(game.appid) === params.get("game")) ?? games[0];

    return (
        <>
            <p className={places.note}>
                Average players over 3 days, not the current online. Now is the last 3 full days, before is the best
                level more than a week ago, “new” had no players then. Calculated on {day(calculatedAt)} (UTC), once a day.
            </p>
            {!selected ? (
                <div className={places.message}>No servers are growing fast today</div>
            ) : params.get("variant") === "b" ? (
                games.map((game) => <GameCard key={game.appid} game={game} short />)
            ) : (
                <>
                    <div className={`${page.periodTabs} ${styles.gameTabs}`}>
                        {games.map((game) => (
                            <button
                                key={game.appid}
                                type="button"
                                className={game === selected ? page.activeTab : undefined}
                                aria-pressed={game === selected}
                                // in the address, so "Back" from a server opens the same game
                                onClick={() => setParams({ game: String(game.appid) }, { replace: true })}
                            >
                                {game.name}
                            </button>
                        ))}
                    </div>
                    <GameCard game={selected} />
                </>
            )}
        </>
    );
};

export const Charts: React.FC = () => (
    <div className={page.pageContainer}>
        <div className={page.serversHeader}>
            <h1>Fast growing servers</h1>
        </div>
        <Content />
    </div>
);
