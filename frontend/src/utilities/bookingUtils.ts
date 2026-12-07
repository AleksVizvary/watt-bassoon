import { londonParts } from "./calendarUtils";

export function findStartEnd(selectedSlots: string[]) {
    const result = findMinMax(selectedSlots);
    if (!result) return;

    const start = new Date(result.min).toISOString();
    const end = new Date(result.max + 30 * 60 * 1000).toISOString();
    return { start, end };
}

function findMinMax(selectedSlots: string[]) {
    if (selectedSlots.length < 2) {
        return;
    }
    let max = milisecs(selectedSlots[0]);
    if (max === undefined) return;
    let min = max;

    for (const slot of selectedSlots) {
        const time = milisecs(slot);
        if (time === undefined) return;
        if (time > max) {
            max = time;
        } else if (time < min) {
            min = time;
        }
    }

    return { min, max };
}

function milisecs(slot: string) {
    if (slot.length < 12) return;

    const date = slot.slice(0, 10);
    const slotNumber = Number(slot.slice(11));
    const midnight = Date.parse(date);
    if (!Number.isFinite(midnight) || !Number.isInteger(slotNumber) || slotNumber < 0 || slotNumber > 47) return;

    const time = midnight + 30 * 60 * 1000 * slotNumber;
    // Londyn używa czasu UTC lub UTC+1. Sprawdzamy, który odpowiada godzinie z kafelka.
    const candidates = [time, time - 60 * 60 * 1000];
    const matches = candidates.filter((candidate) => {
        const parts = londonParts(new Date(candidate));
        return parts.date === date && parts.hour * 2 + parts.minute / 30 === slotNumber;
    });

    // Godzina może nie istnieć albo wystąpić dwa razy przy zmianie czasu.
    if (matches.length !== 1) return;
    return matches[0];
}
