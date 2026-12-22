// What the page keeps in the address and sends to GET /servers
export interface ListFilters {
    search: string;
    region: string;
    map: string;
    options: string; // "wipe:weekly,mode:pve"
    online: string; // "true" or empty
    secure: string;
}

// The API sends codes of continents, by the country of the IP address
export const REGIONS: Record<string, string> = {
    EU: "Europe",
    NA: "North America",
    SA: "South America",
    AS: "Asia",
    OC: "Oceania",
    AF: "Africa",
};

// The API answers 400 to a broken pair, so a pair from an edited link that does not fit is dropped
export function parseOptions(text: string): Map<string, string> {
    const pairs = text.split(",").filter((pair) => /^[a-z]+:[^\s,:]+$/.test(pair));
    return new Map(pairs.map((pair) => pair.split(":") as [string, string]));
}

export const formatOptions = (options: Map<string, string>) =>
    [...options].map(([key, value]) => `${key}:${value}`).join(",");

// The list also has servers that are offline now, so a bare number would not match its total
export const onlineText = (servers: number) => `${servers.toLocaleString("en-US")} online`;
