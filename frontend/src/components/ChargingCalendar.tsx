import type { ReactElement } from "react";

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
export default function ChargingCalendar({ cleanestWindow }: ChargingCalendarProps) {
    const days = ["Dziś", "Jutro", "Pojutrze"];
    const today = londonParts(new Date()).date;
    const selectedSlots = getSelectedSlots(cleanestWindow);

    const calendarDays: ReactElement[] = [];

    for (let dayIndex = 0; dayIndex < days.length; dayIndex++) {
        const date = addDays(today, dayIndex);

        calendarDays.push(
            <CalendarDay
                name={days[dayIndex]}
                date={date}
                selectedSlots={selectedSlots}

                key={date}
            />,
        );
    }

    return (
        <div>
            <h2>Termin ładowania</h2>
            {calendarDays}
        </div>
    );
}

function getSelectedSlots(cleanestWindow: ChargingCalendarProps["cleanestWindow"]) {
    const selectedSlots = new Set<string>();
    if (!cleanestWindow) {
        return selectedSlots;
    }

    const start = Date.parse(cleanestWindow.start);
    const end = Date.parse(cleanestWindow.end);

    for (let time = start; time < end; time += 30 * 60 * 1000) {
        const { date, hour, minute } = londonParts(new Date(time));
        const slot = hour * 2 + minute / 30;

        selectedSlots.add(`${date}-${slot}`);
    }

    return selectedSlots;
}

type CalendarDayProps = {
    name: string;
    date: string;
    selectedSlots: Set<string>;
};

function CalendarDay({ name, date, selectedSlots }: CalendarDayProps) {
    const rows: ReactElement[] = [];

    for (let row = 0; row < 2; row++) {
        const slots: ReactElement[] = [];

        for (let i = 0; i < 24; i++) {
            const slot = row * 24 + i;
            const selected = selectedSlots.has(`${date}-${slot}`);

            slots.push(<CalendarSlot key={slot} slot={slot} selected={selected} />);
        }

        rows.push(<div key={row}>{slots}</div>);
    }

    return (
        <div>
            <h3>{name}</h3>
            {rows}
        </div>
    );
}

type CalendarSlotProps = {
    slot: number;
    selected: boolean;
};

function CalendarSlot({ slot, selected }: CalendarSlotProps) {
    const hour = Math.floor(slot / 2);
    const minute = slot % 2 === 0 ? "00" : "30";

    return (
        <button
            type="button"
            disabled
            style={{ backgroundColor: selected ? "lightgreen" : "" }}
        >
            {String(hour).padStart(2, "0")}:{minute}
        </button>
    );
}
