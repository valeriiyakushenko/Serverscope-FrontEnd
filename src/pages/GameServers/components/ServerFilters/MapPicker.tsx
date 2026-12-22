import { useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./ServerFilters.module.scss";

interface MapPickerProps {
    maps: { value: string; servers: number }[];
    value: string;
    onChange: (map: string) => void;
}

// Rust has hundreds of maps: typing finds the rest
const MAX_SHOWN = 50;

export function MapPicker({ maps, value, onChange }: MapPickerProps) {
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [typed, setTyped] = useState<string | null>(null); // null: the list is closed
    const [active, setActive] = useState(0);

    const isOpen = typed !== null;
    const needle = (typed ?? "").trim().toLowerCase();
    const found = maps.filter((map) => map.value.toLowerCase().includes(needle));
    // the first row clears the filter
    const rows = [
        ...(needle ? [] : [{ value: "", label: "Any map", servers: null }]),
        ...found.slice(0, MAX_SHOWN).map((map) => ({ ...map, label: map.value })),
    ];

    const search = (text: string) => {
        setTyped(text);
        setActive(0);
    };
    // Enter right after opening keeps the chosen map
    const open = () => {
        setTyped("");
        setActive(value ? maps.slice(0, MAX_SHOWN).findIndex((map) => map.value === value) + 1 || -1 : 0);
    };
    const choose = (map: string) => {
        setTyped(null);
        inputRef.current?.blur();
        if (map !== value) onChange(map);
    };
    const move = (step: number) => {
        const next = Math.min(Math.max(active + step, 0), rows.length - 1);
        setActive(next);
        document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
            setTyped(null);
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (isOpen) move(e.key === "ArrowDown" ? 1 : -1);
            else open();
        } else if (e.key === "Enter" && isOpen && rows[active]) {
            choose(rows[active].value);
        }
    };

    return (
        <div className={styles.field}>
            <label htmlFor={id}>Map</label>
            <div className={styles.picker}>
                <input
                    ref={inputRef}
                    id={id}
                    type="text"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-list`}
                    aria-activedescendant={isOpen && rows[active] ? `${id}-${active}` : undefined}
                    autoComplete="off"
                    className={styles.control}
                    placeholder={isOpen && value ? value : "Any map"}
                    value={typed ?? value}
                    onFocus={open}
                    onClick={() => !isOpen && open()}
                    onChange={(e) => search(e.target.value)}
                    onBlur={() => setTyped(null)}
                    onKeyDown={handleKeyDown}
                />
                {isOpen && (
                    // the mouse must not take the focus away before the click
                    <ul id={`${id}-list`} role="listbox" className={styles.list} onMouseDown={(e) => e.preventDefault()}>
                        {rows.map((row, i) => (
                            <li
                                key={row.value}
                                id={`${id}-${i}`}
                                role="option"
                                aria-selected={row.value === value}
                                className={i === active ? styles.activeRow : undefined}
                                onMouseMove={() => setActive(i)}
                                onClick={() => choose(row.value)}
                            >
                                <span>{row.label}</span>
                                {row.servers !== null && <span>{row.servers.toLocaleString("en-US")}</span>}
                            </li>
                        ))}
                        {found.length === 0 && <li className={styles.hint}>No such map</li>}
                        {found.length > MAX_SHOWN && (
                            <li className={styles.hint}>{found.length - MAX_SHOWN} more, type to find</li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
}
