import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { CancelReservation, LoadMyReservations } from "../api/backendApi";
import type { Reservation } from "../types/types";
import { showError } from "../utilities/errorUtils";

type MyReservationsProps = {
    onClose: () => void;
    onCancelled: () => void;
};

export default function MyReservations({ onClose, onCancelled }: MyReservationsProps) {
    const [reservations, setReservations] = useState<Reservation[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(function () {
        loadReservations();
    }, []);

    async function loadReservations() {
        try {
            const result = await LoadMyReservations();
            setReservations(result);
            setError(null);
        } catch (error) {
            setReservations(null);
            setError("Nie udało się pobrać rezerwacji.");
            showError(error, "Nie udało się pobrać rezerwacji.");
        }
    }

    async function cancelReservation(id: number) {
        setDeleting(true);

        try {
            await CancelReservation(id);
            alert("Rezerwacja anulowana.");
        } catch (error) {
            showError(error, "Nie udało się potwierdzić anulowania. Sprawdź listę.");
        }

        await loadReservations();
        onCancelled();
        setDeleting(false);
    }

    const reservationItems: ReactElement[] = [];

    if (reservations !== null) {
        for (const reservation of reservations) {
            reservationItems.push(
                <li key={reservation.id}>
                    <p>
                        {reservation.name} — {reservation.location}
                    </p>
                    <p>
                        Początek:{" "}
                        {new Date(reservation.start_time).toLocaleString("pl-PL", {
                            timeZone: "Europe/London",
                        })}
                    </p>
                    <p>
                        Koniec:{" "}
                        {new Date(reservation.end_time).toLocaleString("pl-PL", {
                            timeZone: "Europe/London",
                        })}
                    </p>
                    <button
                        type="button"
                        disabled={deleting}
                        onClick={function () {
                            cancelReservation(reservation.id);
                        }}
                    >
                        Anuluj
                    </button>
                </li>,
            );
        }
    }

    return (
        <div className="reservations-overlay">
            <aside
                className="reservations-popup"
                role="dialog"
                aria-label="Moje rezerwacje"
            >
                <button type="button" onClick={onClose}>
                    Zamknij
                </button>

                <h2>Moje rezerwacje</h2>
                <p>Godziny w czasie londyńskim</p>

                {error && <p>{error}</p>}
                {reservations === null && error === null && <p>Ładowanie...</p>}
                {reservations !== null && reservations.length === 0 && <p>Brak rezerwacji.</p>}

                <ul>{reservationItems}</ul>
            </aside>
        </div>
    );
}
