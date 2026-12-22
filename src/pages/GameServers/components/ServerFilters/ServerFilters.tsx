import { useId, useState } from "react";
import { useGetServerFiltersQuery } from "../../../../services/serverApi";
import { FilterInput } from "../FilterInput";
import { formatOptions, onlineText, parseOptions, REGIONS, type ListFilters } from "./filterParams";
import { MapPicker } from "./MapPicker";
import styles from "./ServerFilters.module.scss";

interface SelectProps {
    label: string;
    values: { value: string; label: string; servers: number }[];
    value: string;
    onChange: (value: string) => void;
}

function FilterSelect({ label, values, value, onChange }: SelectProps) {
    const id = useId();
    // a value from a link that no online server has now: without its own row the select would show "Any"
    const isListed = !value || values.some((item) => item.value === value);
    return (
        <div className={styles.field}>
            <label htmlFor={id}>{label}</label>
            <select id={id} className={styles.control} value={value} onChange={(e) => onChange(e.target.value)}>
                <option value="">Any</option>
                {!isListed && <option value={value}>{value} ({onlineText(0)})</option>}
                {values.map((item) => (
                    <option key={item.value} value={item.value}>
                        {item.label} ({onlineText(item.servers)})
                    </option>
                ))}
            </select>
        </div>
    );
}

interface ServerFiltersProps {
    appid: number;
    filters: ListFilters;
    onChange: (changes: Partial<ListFilters>, isTyping?: boolean) => void;
}

const NO_FILTERS: ListFilters = { search: "", region: "", map: "", options: "", online: "", secure: "" };

export function ServerFilters({ appid, filters, onChange }: ServerFiltersProps) {
    const [isOpen, setIsOpen] = useState(false); // only a phone hides the filters
    // An extra: without it, or when it fails, the list still has the search and the checkboxes
    const { currentData } = useGetServerFiltersQuery(appid);
    const regions = currentData?.regions ?? [];
    const maps = currentData?.maps ?? [];
    const groups = currentData?.options ?? [];

    const chosen = parseOptions(filters.options);
    const chooseOption = (key: string) => (value: string) => {
        const next = new Map(chosen);
        if (value) next.set(key, value);
        else next.delete(key);
        onChange({ options: formatOptions(next) });
    };

    const hiddenCount = chosen.size
        + [filters.region, filters.map, filters.online, filters.secure].filter(Boolean).length;

    return (
        <div className={styles.card}>
            <FilterInput
                label="Server name or IP"
                placeholder="Name or 1.2.3.4:27015"
                value={filters.search}
                onChange={(search) => onChange({ search }, true)}
            />

            <div className={styles.bar}>
                <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    Filters{hiddenCount > 0 && ` (${hiddenCount})`}
                </button>
                {(hiddenCount > 0 || filters.search) && (
                    <button type="button" className={styles.reset} onClick={() => onChange(NO_FILTERS)}>
                        Reset filters
                    </button>
                )}
            </div>

            <div className={`${styles.more} ${isOpen ? styles.open : ""}`}>
                {(regions.length > 0 || filters.region) && (
                    <FilterSelect
                        label="Region"
                        values={regions.map((item) => ({ ...item, label: REGIONS[item.value] ?? item.value }))}
                        value={filters.region}
                        onChange={(region) => onChange({ region })}
                    />
                )}
                {(maps.length > 0 || filters.map) && (
                    <MapPicker maps={maps} value={filters.map} onChange={(map) => onChange({ map })} />
                )}
                {groups.map((group) => (
                    <FilterSelect
                        key={group.key}
                        label={group.label}
                        values={group.values}
                        value={chosen.get(group.key) ?? ""}
                        onChange={chooseOption(group.key)}
                    />
                ))}

                <div className={styles.status}>
                    <span className={styles.statusLabel}>Status</span>
                    <div className={styles.checkboxGroup}>
                        {([["online", "Is online"], ["secure", "Is secure"]] as const).map(([name, label]) => (
                            <label key={name} className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    checked={!!filters[name]}
                                    onChange={(e) => onChange({ [name]: e.target.checked ? "true" : "" })}
                                />
                                <span className={styles.customCheck}></span>
                                {label}
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
