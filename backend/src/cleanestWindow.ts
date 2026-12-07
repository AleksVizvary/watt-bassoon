type GenerationSource = {
    fuel: string;
    perc: number;
};

export type GenerationSlot = {
    from: string;
    to: string;
    generationmix: GenerationSource[];
};

export const cleanSources = ["biomass", "nuclear", "hydro", "wind", "solar"];

/** Wyszukuje ciągłe okno ładowania o najwyższym średnim udziale czystej energii
 * Zwraca null, jeśli nie ma poprawnego okna */
export async function findCleanestWindow(hours: number, from: string, to: string) {
    if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
        throw new Error("Wybierz od 1 do 6 pełnych godzin.");
    }
    const data = await fetchGenerationSlots(from, to);

    const slotsNeeded = hours * 2;
    let best = null;

    for (let i = 0; i <= data.length - slotsNeeded; i++) {
        const window = data.slice(i, i + slotsNeeded);

        // Pomijamy niepełne, nieciągłe lub przeszłe okna.
        const valid = isWindowValid(window);
        if (!valid) continue;

        let total = 0;

        for (const halfHourSlot of window) {
            total += getCleanSourcePercentage(halfHourSlot);
        }
        const average = total / slotsNeeded;

        if (best === null || average > best.averageCleanEnergy) {
            best = {
                start: window[0].from,
                end: window[window.length - 1].to,
                averageCleanEnergy: average,
            };
        }
    }

    return best;
}

/**
 * Pobiera półgodzinne przedziały miksu energetycznego
 * z Carbon Intensity API dla podanego zakresu czasu.
 */
export async function fetchGenerationSlots(from: string, to: string) {
    const response = await fetch(
        `https://api.carbonintensity.org.uk/generation/${from}/${to}`,
    );

    if (!response.ok) {
        throw new Error("Nie udało się pobrać danych.");
    }

    const { data }: { data: GenerationSlot[] } = await response.json();
    return data;
}

function isWindowValid(window: GenerationSlot[]) {
    return window.every((slot, index) => {
        const start = Date.parse(slot.from);
        const end = Date.parse(slot.to);

        return (
            start >= Date.now() &&
            end - start === 30 * 60 * 1000 &&
            (index === 0 || Date.parse(window[index - 1].to) === start) &&
            cleanSources.every((fuel) =>
                slot.generationmix.some(
                    (source) => source.fuel === fuel && Number.isFinite(source.perc),
                ),
            )
        );
    });
}

function getCleanSourcePercentage(slot: GenerationSlot): number {
    let total: number = 0;
    for (const source of slot.generationmix) {
        for (const cleanSource of cleanSources) {
            if (source.fuel === cleanSource) {
                total += source.perc;
                break;
            }
        }
    }
    return total;
}
