import { cleanSources, fetchGenerationSlots } from "./cleanestWindow.ts";
import type { GenerationSlot } from "./cleanestWindow.ts";

const halfHour = 30 * 60 * 1000;

/** Oblicza miks energetyczny dla trzech dni, wedlug czasu brytyjskiego. */
export async function getEnergyMix() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 3);

    const from = start.toISOString().slice(0, 16) + "Z";
    const to = end.toISOString().slice(0, 16) + "Z";
    const slots = await fetchGenerationSlots(from, to);

    const sourceNames = ["biomass", "coal", "imports", "gas", "nuclear", "other", "hydro", "solar", "wind"];

    for (const slot of slots) {
        const time = Date.parse(slot.from);
        if (!Number.isFinite(time) || time < start.getTime() || time >= end.getTime()) continue;
        if (Date.parse(slot.to) - time !== halfHour || (time - start.getTime()) % halfHour !== 0) continue;
        if (!Array.isArray(slot.generationmix)) continue;
        for (const source of slot.generationmix) {
            if (typeof source.fuel === "string" && !sourceNames.includes(source.fuel)) {
                sourceNames.push(source.fuel);
            }
        }
    }

    const days = [];

    for (let i = 0; i < 3; i++) {
        const dayStart = new Date(start);
        dayStart.setDate(dayStart.getDate() + i);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        days.push(calculateDay(slots, sourceNames, dayStart, dayEnd));
    }

    return days;
}

function calculateDay(slots: GenerationSlot[], sourceNames: string[], start: Date, end: Date) {
    const totals: number[] = [];
    for (let i = 0; i < sourceNames.length; i++) totals.push(0);

    const seenSlots = new Set<number>();
    let count = 0;

    for (const slot of slots) {
        const time = Date.parse(slot.from);
        if (!Number.isFinite(time) || time < start.getTime() || time >= end.getTime()) continue;
        if (Date.parse(slot.to) - time !== halfHour || (time - start.getTime()) % halfHour !== 0) continue;
        if (seenSlots.has(time) || !Array.isArray(slot.generationmix)) continue;

        const values: number[] = [];
        for (const name of sourceNames) {
            let value: number | null = null;
            for (const source of slot.generationmix) {
                if (source.fuel === name && Number.isFinite(source.perc) && source.perc >= 0 && source.perc <= 100) {
                    value = source.perc;
                    break;
                }
            }
            if (value === null) break;
            values.push(value);
        }

        if (values.length !== sourceNames.length) continue;
        seenSlots.add(time);
        count++;
        for (let i = 0; i < totals.length; i++) totals[i] += values[i];
    }

    const mix: { fuel: string; perc: number }[] = [];
    let cleanPercentage = 0;

    if (count > 0) {
        for (let i = 0; i < sourceNames.length; i++) {
            const average = totals[i] / count;
            mix.push({ fuel: sourceNames[i], perc: average });
            if (cleanSources.includes(sourceNames[i])) cleanPercentage += average;
        }
    }

    const month = String(start.getMonth() + 1).padStart(2, "0");
    const day = String(start.getDate()).padStart(2, "0");
    const expectedIntervals = (end.getTime() - start.getTime()) / halfHour;

    return {
        date: `${start.getFullYear()}-${month}-${day}`,
        mix,
        cleanPercentage: count > 0 ? cleanPercentage : null,
        complete: count === expectedIntervals,
        intervals: count,
        expectedIntervals,
    };
}

