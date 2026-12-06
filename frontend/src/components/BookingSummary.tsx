import { findStartEnd } from "../utilities/bookingUtils";
import { SaveReservation } from "../api/backendApi";

type BookingSummaryProp = {
    selectedCharger: number | null;
    selectedSlots: string[];
    onBooked: () => void;
};

export default function BookingSummary({ selectedCharger, selectedSlots, onBooked }: BookingSummaryProp) {
    const validLength = selectedSlots.length >= 2 && selectedSlots.length <= 12 && selectedSlots.length % 2 === 0;

    const period = validLength ? findStartEnd(selectedSlots) : undefined;
    async function book() {
        if (selectedCharger === null || !period) return;

        try {
            await SaveReservation(selectedCharger, period.start, period.end);
            onBooked();
            alert("Rezerwacja zapisana!");
        } catch (error) {
            console.error(error);
            alert(error instanceof Error ? error.message : "Nie udało się zapisać rezerwacji.");
        }
    }
    return (
        <div>
            <h2>Podsumowanie rezerwacji</h2>
            <p>Ładowarka: {selectedCharger ?? "nie wybrano"}</p>
            {period ? (
                <>
                    <p>Początek: {new Date(period.start).toLocaleString("pl-PL", { timeZone: "Europe/London" })}</p>
                    <p>Koniec: {new Date(period.end).toLocaleString("pl-PL", { timeZone: "Europe/London" })}</p>
                    <p>Czas ładowania: {selectedSlots.length / 2} h</p>
                </>
            ) : (
                <p>Wybierz zakres od 1 do 6 pełnych godzin.</p>
            )}
            <button
                onClick={book}
                disabled={selectedCharger === null || !period}
            >
                Zarezerwuj
            </button>
        </div>
    );
}

