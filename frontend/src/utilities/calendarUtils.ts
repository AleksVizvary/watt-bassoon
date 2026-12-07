import type { BookedDate, CleanestWindow } from "../types/types";

const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

export function londonParts(date: Date) {
    const parts = formatter.formatToParts(date);
    const get = (name: string) => parts.find((part) => part.type === name)?.value;

    return {
        date: `${get("year")}-${get("month")}-${get("day")}`,
        hour: Number(get("hour")),
        minute: Number(get("minute")),
    };
}

export function addDays(date: string, days: number) {
    const result = new Date(`${date}T00:00:00Z`);
    result.setUTCDate(result.getUTCDate() + days);
    return result.toISOString().slice(0, 10);
}

function addSlots(slots: Set<string>, start: number, end: number) {
    const halfHour = 30 * 60 * 1000;

    // Początek kafelka, w którym zaczyna się przedział.
    const firstSlot = Math.floor(start / halfHour) * halfHour;

    for (let time = firstSlot; time < end; time += halfHour) {
        const { date, hour, minute } = londonParts(new Date(time));
        const slot = hour * 2 + minute / 30;

        slots.add(`${date}-${slot}`);
    }
}

export function getCleanestSlots(cleanestWindow: CleanestWindow | null) {
    const slots = new Set<string>();

    if (cleanestWindow === null) return slots;

    addSlots(slots, Date.parse(cleanestWindow.start), Date.parse(cleanestWindow.end));

    return slots;
}

export function getBookedSlots(bookedDates: BookedDate[] | null) {
    const slots = new Set<string>();

    if (bookedDates === null) return slots;

    for (const bookedDate of bookedDates) {
        addSlots(slots, Date.parse(bookedDate.start_time), Date.parse(bookedDate.end_time));
    }

    return slots;
}
