import type React from "react";
import { useState } from "react";
import styles from "./ServerRow.module.scss";
import ServerGraph from '../../../../components/ServerGraph/ServerGraph'; 
import { Link } from "react-router-dom";
import { CountryFlag } from "../../../../components/CountryFlag/CountryFlag";

export interface ServerRowProps {
    id: number;
    rank: number;
    name: string;
    players: string;
    address: string;
    country?: string | null;
    graphData?: number[];
    notCounted?: boolean;
    isOffline?: boolean;
    isFavorite?: boolean;
    isPinned?: boolean; // above the list
}

export const ServerRow: React.FC<ServerRowProps> = ({ id, rank, name, players, address, country, graphData, notCounted, isOffline, isFavorite, isPinned }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async (e: React.MouseEvent) => {
        e.preventDefault(); // the row is a link: copying must not open it
        e.stopPropagation();
        
        try {
            await navigator.clipboard.writeText(address);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy address: ", err);
        }
    };

    const classes = [
        styles.row,
        notCounted && styles.notCounted,
        isOffline && styles.offline,
        isPinned && styles.pinned,
    ].filter(Boolean).join(' ');

    return (
        <Link to={`/servers/${id}`} className={styles.rowLink}>
            <div className={classes}>
                <div className={styles.rank} title={notCounted ? "Not ranked" : undefined}>{rank ? `#${rank}` : "—"}</div>
                <div className={styles.nameCell}>
                    <span className={styles.serverName}>
                        {isFavorite && <span className={styles.star} role="img" aria-label="In favorites" title="In favorites">★</span>}
                        {name}
                    </span>
                    {notCounted && (
                        <span
                            className={styles.tag}
                            title="Left out of the charts and rating: unusual player numbers at this address"
                        >
                            Not counted
                        </span>
                    )}
                </div>
                
                <div className={styles.graphContainer}>
                    <ServerGraph data={graphData || []} color={notCounted || isOffline ? "#87898A" : undefined} />
                </div>
                
                <div className={styles.players}>{isOffline ? "Offline" : players}</div>
                
                <div className={`${styles.address} ${styles.addressCell}`}>
                    <CountryFlag code={country} />
                    <span className={styles.addressText}>{address}</span>
                    <button 
                        onClick={handleCopy} 
                        className={`${styles.copyBtn} ${copied ? styles.copied : ""}`}
                        title="Copy to clipboard"
                    >
                        {copied ? "Copied!" : (
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        )}
                    </button>
                </div>
            </div>
        </Link>
    );
};