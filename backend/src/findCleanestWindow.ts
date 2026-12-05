type GenerationSource = {
  fuel: string;
  perc: number;
};

type GenerationSlot = {
  from: string;
  to: string;
  generationmix: GenerationSource[];
};

export async function findCleanestWindow(
  hours: number,
  from: string,
  to: string,
) {
  if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
    throw new Error("Wybierz od 1 do 6 pełnych godzin.");
  }

  const response = await fetch(
    `https://api.carbonintensity.org.uk/generation/${from}/${to}`,
  );

  if (!response.ok) {
    throw new Error("Nie udało się pobrać danych.");
  }

  const { data }: { data: GenerationSlot[] } = await response.json();

  const cleanSources = ["biomass", "nuclear", "hydro", "wind", "solar"];
  const slotsNeeded = hours * 2;
  let best = null;

  for (let i = 0; i <= data.length - slotsNeeded; i++) {
    const window = data.slice(i, i + slotsNeeded);

    // Pomijamy niepełne, nieciągłe lub przeszłe okna.
    const valid = window.every((slot, index) => {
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

    if (!valid) continue;

    const total = window.reduce((sum, slot) => {
      return (
        sum +
        slot.generationmix
          .filter((source) => cleanSources.includes(source.fuel))
          .reduce((slotSum, source) => slotSum + source.perc, 0)
      );
    }, 0);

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
