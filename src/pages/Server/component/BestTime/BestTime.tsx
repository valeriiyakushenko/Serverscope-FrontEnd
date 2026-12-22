import { useState } from "react";
import type { ServerInsights } from "../../../../services/types/server.types";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { busiestHour, DAYS, expectedPeak, hourRange, toLocalWeek, visitorOffset, zoneName } from "./activity";
import styles from "./BestTime.module.scss";

interface BestTimeProps {
    activity: NonNullable<ServerInsights["activity"]>;
    forecast?: { time: string; players: number }[];
}

const count = (players: number) => Math.round(players).toLocaleString("en-US");

// One color from dark to light; an hour with no players still differs from an hour without data
const cellColor = (share: number) => `rgba(229, 255, 156, ${0.06 + 0.94 * share})`;

export function BestTime({ activity, forecast = [] }: BestTimeProps) {
    const [shown, setShown] = useState<{ day: number; hour: number } | null>(null);

    const offset = visitorOffset();
    const week = toLocalWeek(activity.cells, offset);
    const busiest = busiestHour(week);
    if (busiest.players === 0) return null; // nobody played: there is no best time

    const busiestText = `${DAYS[busiest.day]}, ${hourRange(busiest.hour, offset)}`;
    const peak = expectedPeak(forecast);
    const shownPlayers = shown && week[shown.day][shown.hour];

    return (
        <section className={styles.card}>
            <div>
                <h2 className={styles.title}>Best time to play</h2>
                <p className={styles.note}>Average players in the last 28 days, in your time zone ({zoneName(offset)})</p>
            </div>

            <div className={styles.body}>
                <div className={styles.map}>
                    <div
                        className={styles.grid}
                        role="img"
                        aria-label={`Average players by weekday and hour. Busiest: ${busiestText}`}
                        onMouseLeave={() => setShown(null)}
                    >
                        {week.map((hours, day) => [
                            <span key={DAYS[day]} className={styles.day}>{DAYS[day]}</span>,
                            ...hours.map((players, hour) => (
                                // the click is for a phone, it has no hover
                                <span
                                    key={`${day}-${hour}`}
                                    className={players === null ? styles.empty : styles.cell}
                                    style={players === null ? undefined : { background: cellColor(players / busiest.players) }}
                                    onMouseEnter={() => setShown({ day, hour })}
                                    onClick={() => setShown({ day, hour })}
                                />
                            )),
                        ])}
                        <span />
                        {Array.from({ length: 8 }, (_, i) => (
                            <span key={i} className={styles.hour}>{i * 3}h</span>
                        ))}
                    </div>

                    {shown && (
                        <div className={styles.tooltipArea}>
                            <div
                                className={styles.tooltip}
                                style={{
                                    left: `${(shown.hour + 0.5) / 24 * 100}%`,
                                    top: `${shown.day / 7 * 100}%`,
                                    // near an edge the tooltip stays inside the map
                                    transform: `translate(${-shown.hour / 23 * 100}%, calc(-100% - 6px))`,
                                }}
                            >
                                <ChartTooltip label={`${DAYS[shown.day]}, ${hourRange(shown.hour, offset)}`}>
                                    <p>{shownPlayers === null ? "No data" : `Players: ${count(shownPlayers)}`}</p>
                                </ChartTooltip>
                            </div>
                        </div>
                    )}

                    <div className={styles.legend}>
                        0 <span className={styles.scale} style={{ background: `linear-gradient(90deg, ${cellColor(0)}, ${cellColor(1)})` }} /> {count(busiest.players)} players
                    </div>
                </div>

                <dl className={styles.facts}>
                    <div>
                        <dt>Busiest time</dt>
                        <dd>{busiestText}</dd>
                        <dd className={styles.hint}>{count(busiest.players)} players on average</dd>
                    </div>
                    {activity.fullHoursPerDay !== null && (
                        <div>
                            <dt>Free slots</dt>
                            <dd>Full {activity.fullHoursPerDay.toLocaleString("en-US")} h a day</dd>
                            <dd className={styles.hint}>90% of the slots or more, last 7 days</dd>
                        </div>
                    )}
                    {peak && (
                        <div>
                            <dt>Expected peak</dt>
                            <dd>
                                {new Date(peak.time).toLocaleString("en-GB", {
                                    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                                })}
                            </dd>
                            <dd className={styles.hint}>about {count(peak.players)} players, by the forecast</dd>
                        </div>
                    )}
                </dl>
            </div>
        </section>
    );
}
