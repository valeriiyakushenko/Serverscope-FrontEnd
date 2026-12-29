import { useId, useState } from "react";
import type { GameItem } from "../../../../services/types/game.type";
import styles from "./NotCounted.module.scss";

interface NotCountedProps {
    game: GameItem;
}

// Steam is asked for only a part of this game's servers, so numbers would not tell how many are left out
const COUNTER_STRIKE_16 = 10;

const timeText = (time: string) => new Date(time).toLocaleString("en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
});

// "+" when Steam did not give the whole list, so there are at least this many
const amount = (value: number, unit: "server" | "player", atLeast = false) =>
    `${value.toLocaleString("en-US")}${atLeast ? "+" : ""} ${unit}${value === 1 && !atLeast ? "" : "s"}`;

export function NotCounted({ game }: NotCountedProps) {
    const [isOpen, setIsOpen] = useState(false);
    const detailsId = useId();

    if (game.appid === COUNTER_STRIKE_16) {
        return (
            <section className={styles.card} aria-label="Servers not listed">
                <p className={styles.title}>Some servers are not listed</p>
                <p className={styles.note}>
                    Addresses with unusual player numbers, temporary addresses and other game versions are left out
                </p>
            </section>
        );
    }

    if (!game.notCounted) return null;

    const { servers, players, atLeast } = game.notCounted;
    const updated = <time dateTime={game.updated_at}>{timeText(game.updated_at)}</time>;

    if (servers === 0) {
        return (
            <section className={styles.card} aria-label="Servers not counted">
                <p className={styles.title}>All listed servers are counted</p>
                <p className={styles.note}>No unusual player numbers in the Steam list · {updated}</p>
            </section>
        );
    }

    return (
        <section className={styles.card} aria-label="Servers not counted">
            <div className={styles.summary}>
                <div className={styles.text}>
                    <p className={styles.title}>
                        Not counted: {amount(servers, "server", atLeast)} reporting {amount(players, "player", atLeast)}
                    </p>
                    <p className={styles.note}>Unusual player numbers, left out of the charts and rating · {updated}</p>
                </div>
                <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={isOpen}
                    aria-controls={detailsId}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? "Hide" : "Why?"}
                </button>
            </div>

            <div id={detailsId} className={styles.details} hidden={!isOpen}>
                <div className={styles.bar} aria-hidden="true">
                    <span className={styles.counted} style={{ flexGrow: game.players }} />
                    <span className={styles.left} style={{ flexGrow: players }} />
                </div>
                <dl className={styles.legend}>
                    <div>
                        <dt><i className={styles.counted} />Counted</dt>
                        <dd>{amount(game.players, "player")}<small>{amount(game.servers, "server")}</small></dd>
                    </div>
                    <div>
                        <dt><i className={styles.left} />Not counted</dt>
                        <dd>{amount(players, "player", atLeast)}<small>{amount(servers, "server", atLeast)}</small></dd>
                    </div>
                    <div>
                        <dt>Both together</dt>
                        <dd>
                            {amount(game.players + players, "player", atLeast)}
                            <small>{amount(game.servers + servers, "server", atLeast)}</small>
                        </dd>
                    </div>
                </dl>
                <div className={styles.explanation}>
                    <p>
                        Some addresses list hundreds of servers, keep dozens of them full at once, or report more players
                        than the game allows. This does not look like people playing, so every server at such an address
                        is left out of the charts, maps, regions and rating.
                    </p>
                    <p>
                        It is a sign, not proof. An address is counted again after 7 days without it. Some of these
                        servers can still be found by name or IP.
                    </p>
                </div>
            </div>
        </section>
    );
}
