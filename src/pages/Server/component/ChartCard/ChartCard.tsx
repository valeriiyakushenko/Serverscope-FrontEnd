import type { ReactNode } from "react";
import { BLOCK_LIMIT_MS, useServerText } from "../../../../hooks/useServerText";
import { errorText } from "../../../../services/errorText";
import styles from "./ChartCard.module.scss";

export type Period = "24h" | "3d" | "7d" | "30d";

const PERIOD_LABELS: Record<Period, string> = { "24h": "1D", "3d": "3D", "7d": "7D", "30d": "30D" };

interface ChartCardProps<P extends Period> {
    title: string;
    note?: ReactNode;
    periods: readonly P[];
    period: P;
    onPeriodChange: (period: P) => void;
    isLoading: boolean;
    error?: unknown;
    emptyText: string;
    // the chart; when there is nothing to draw, emptyText takes its place
    children: ReactNode;
}

export function ChartCard<P extends Period>({
    title, note, periods, period, onPeriodChange, isLoading, error, emptyText, children,
}: ChartCardProps<P>) {
    useServerText(isLoading, BLOCK_LIMIT_MS);

    return (
        <div className={styles.chartCard}>
            <div className={styles.header}>
                <h3 className={styles.title}>{title}</h3>
                <div className={styles.periodTabs}>
                    {periods.map((value) => (
                        <button
                            key={value}
                            type="button"
                            className={period === value ? styles.activeTab : undefined}
                            aria-pressed={period === value}
                            onClick={() => onPeriodChange(value)}
                        >
                            {PERIOD_LABELS[value]}
                        </button>
                    ))}
                </div>
            </div>
            {note && <div className={styles.note}>{note}</div>}
            {isLoading ? (
                <div className={styles.message}>Loading chart...</div>
            ) : error ? (
                <div className={styles.message}>{errorText(error, "Failed to load the chart. Please try again later.")}</div>
            ) : children || <div className={styles.message}>{emptyText}</div>}
        </div>
    );
}
