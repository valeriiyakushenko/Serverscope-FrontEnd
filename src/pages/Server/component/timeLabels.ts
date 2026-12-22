// Hours and minutes are in the browser's time zone. A point per day is a UTC day, so its label is in UTC
export const hourLabel = (time: string) => `${new Date(time).getHours()}h`;

export const dayLabel = (time: string, timeZone?: "UTC") =>
    new Date(time).toLocaleDateString([], { day: "2-digit", month: "2-digit", timeZone });

export const momentLabel = (time: string) =>
    new Date(time).toLocaleString([], { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
