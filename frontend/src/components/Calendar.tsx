import { ReactElement, useEffect, useState } from "react";
import { LoadBookedDates } from "../api/backendApi";
import type { BookedDate, CleanestWindow } from "../types/types";
import { addDays, getBookedSlots, getCleanestSlots, londonParts } from "../utilities/calendarUtils";
import { showError } from "../utilities/errorUtils";

type ChargingCalendarProps = {
    cleanestWindow: CleanestWindow | null;
    selectedCharger: number | null;
    selectedSlots: string[];
    setSelectedSlots: (selectedSlots: string[]) => void;
};

function fetchBookedDates(selectedCharger: number, setBookedDates: (value: ((prevState: BookedDate[] | null) => BookedDate[] | null) | BookedDate[] | null) => void) {
    let current = true;
    LoadBookedDates(selectedCharger)
        .then((dates) => {
            if (current) setBookedDates(dates);
        })
        .catch((error) => {
            if (current) showError(error, "Nie udało się pobrać zajętych terminów.");
        });

    return () => {
        current = false;
    };
}

export function Calendar({ cleanestWindow, selectedCharger, selectedSlots, setSelectedSlots }: ChargingCalendarProps) {
    const [bookedDates, setBookedDates] = useState<BookedDate[] | null>(null);

    useEffect(() => {
        setBookedDates(null);

        if (selectedCharger === null) return;
        return fetchBookedDates(selectedCharger, setBookedDates);
    }, [selectedCharger]);

    function selectSlot(key: string) {
        const date = key.slice(0, 10);
        const slot = Number(key.slice(11));

        const previous = slot === 0 ? `${addDays(date, -1)}-47` : `${date}-${slot - 1}`;

        const next = slot === 47 ? `${addDays(date, 1)}-0` : `${date}-${slot + 1}`;

        // Odklikanie wybranego kafelka
        if (selectedSlots.includes(key)) {
            // Nie usuwaj środka przedziału, bo powstałaby przerwa.
            if (selectedSlots.includes(previous) && selectedSlots.includes(next)) return;

            setSelectedSlots(selectedSlots.filter((selected) => selected !== key));
            return;
        }

        if (selectedSlots.length >= 12) return;

        // Pierwszy kafelek może być dowolny.
        // Kolejny musi sąsiadować z którymś już wybranym.
        if (selectedSlots.length > 0 && !selectedSlots.includes(previous) && !selectedSlots.includes(next)) return;

        setSelectedSlots([...selectedSlots, key]);
    }
    const today = londonParts(new Date()).date;
    const cleanestSlots = getCleanestSlots(cleanestWindow);
    const bookedSlots = getBookedSlots(bookedDates);
    const days = ["Dziś", "Jutro", "Pojutrze"];

    return (
        <div className="calendar">
            <h2>Termin ładowania</h2>
            <div className="calendar-legend">
                <span>Najczystsze okno</span>
                <span>Twój wybór</span>
                <span>Zajęte</span>
                <span>Niedostępne</span>
                <span>Wolne</span>
            </div>
            {days.map((name, dayIndex) => {
                const date = addDays(today, dayIndex);
                return (
                    <CalendarDay
                        key={date}
                        name={name}
                        date={date}

                        bookedSlots={bookedSlots}
                        cleanestSlots={cleanestSlots}
                        selectedSlots={selectedSlots}
                        onSelectSlot={selectSlot}

                        availabilityReady={selectedCharger !== null && bookedDates !== null}
                    />
                );
            })}
        </div>
    );
}

type CalendarDayProps = {
    name: string;
    date: string;
    cleanestSlots: Set<string>; // najczystsze okno
    bookedSlots: Set<string>;
    selectedSlots: string[]; // kafelki wybrane przez użytkownika
    onSelectSlot: (slot: string) => void;
    availabilityReady: boolean;
};
function CalendarDay({ name, date, cleanestSlots, bookedSlots, selectedSlots, onSelectSlot, availabilityReady }: CalendarDayProps) {
    const now = londonParts(new Date());
    const currentSlot = now.hour * 2 + Math.floor(now.minute / 30);
    const rows: ReactElement[] = [];

    function createSlot(slot: number) {
        const key = `${date}-${slot}`;

        const booked = bookedSlots.has(key);
        const past = date < now.date || (date === now.date && slot <= currentSlot);
        const disabled = !availabilityReady || booked || past;

        const hour = Math.floor(slot / 2);
        const minute = slot % 2 === 0 ? "00" : "30";

        return (
            <button
                key={key}
                type="button"
                className={`calendar-slot${booked ? " booked" : ""}${cleanestSlots.has(key) ? " cleanest" : ""}`}
                aria-pressed={selectedSlots.includes(key) && !disabled}
                disabled={disabled}
                onClick={() => onSelectSlot(key)}
            >
                {String(hour).padStart(2, "0")}:{minute}
            </button>
        );
    }

    for (let row = 0; row < 2; row++) {
        const slots: ReactElement[] = [];

        for (let i = 0; i < 24; i++) {
            const slot = row * 24 + i;
            slots.push(createSlot(slot));
        }

        rows.push(<div className="calendar-row" key={row}>{slots}</div>);
    }

    return (
        <div className="calendar-day">
            <h3>{name}</h3>
            {rows}
        </div>
    );
}
