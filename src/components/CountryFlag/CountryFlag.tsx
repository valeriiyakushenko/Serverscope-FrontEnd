import type React from "react";
import styles from "./CountryFlag.module.scss";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

// Pictures from country-flag-icons (public/flags): Windows has no flag emoji
export const CountryFlag: React.FC<{ code?: string | null }> = ({ code }) => {
    if (!code) return null;
    const name = countryNames.of(code);
    return <img className={styles.flag} src={`/flags/${code}.svg`} alt={name} title={name} width={18} height={12} />;
};
