import type { ReactNode } from "react";
import styles from "./ChartTooltip.module.scss";

export function ChartTooltip({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className={styles.tooltip}>
            <p className={styles.label}>{label}</p>
            {children}
        </div>
    );
}
