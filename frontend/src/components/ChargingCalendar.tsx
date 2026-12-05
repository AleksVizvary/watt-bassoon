type CleanestWindow = {
  start: string;
  end: string;
  averageCleanEnergy: number;
};

type ChargingCalendarProps = {
  cleanestWindow: CleanestWindow | null;
};

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function londonParts(date: Date) {
  const parts = formatter.formatToParts(date);
  const get = (name: string) => parts.find((part) => part.type === name)?.value;

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")),
    minute: Number(get("minute")),
  };
}

function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export default function ChargingCalendar({
  cleanestWindow,
}: ChargingCalendarProps) {
  const dni = ["Dziś", "Jutro", "Pojutrze"];
  const today = londonParts(new Date()).date;

  // Zapisujemy datę i numer każdego slotu należącego do wyniku.
  const selectedSlots = new Set<string>();

  if (cleanestWindow) {
    const start = Date.parse(cleanestWindow.start);
    const end = Date.parse(cleanestWindow.end);

    for (let time = start; time < end; time += 30 * 60 * 1000) {
      const { date, hour, minute } = londonParts(new Date(time));
      const slot = hour * 2 + minute / 30;
      selectedSlots.add(`${date}-${slot}`);
    }
  }

  return (
    <div>
      <h2>Termin ładowania</h2>

      {dni.map((dzien, dayIndex) => {
        const date = addDays(today, dayIndex);

        return (
          <div key={date}>
            <h3>{dzien}</h3>

            {[0, 1].map((rzad) => (
              <div key={rzad}>
                {Array.from({ length: 24 }, (_, i) => {
                  const slot = rzad * 24 + i;
                  const godzina = Math.floor(slot / 2);
                  const minuta = slot % 2 === 0 ? "00" : "30";
                  const wybrany = selectedSlots.has(`${date}-${slot}`);

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled
                      style={{ backgroundColor: wybrany ? "lightgreen" : "" }}
                    >
                      {String(godzina).padStart(2, "0")}:{minuta}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
