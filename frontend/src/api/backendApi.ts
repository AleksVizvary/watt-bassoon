import type { BookedDate, Charger, CleanestWindow, EnergyMixDay, Reservation } from "../types/types";
import { getOwnerToken } from "../utilities/session";

const apiUrl = import.meta.env.VITE_API_URL;

export async function LoadChargersData() {
    const response = await fetch(`${apiUrl}/api/chargers`);

    if (!response.ok) {
        throw new Error("Nie udało się pobrać ładowarek.");
    }

    const chargers: Charger[] = await response.json();
    return chargers;
}

export async function LoadCleanestWindowData(selectedHours: number) {
    const response = await fetch(`${apiUrl}/api/cleanest-window?hours=${selectedHours}`);

    if (!response.ok) {
        throw new Error("Nie udało się pobrać najczystszego okna.");
    }

    const result: CleanestWindow | null = await response.json();
    return result;
}

export async function LoadBookedDates(chargerID: number) {
    const response = await fetch(`${apiUrl}/api/reservations?chargerId=${chargerID}`);

    if (!response.ok) {
        throw new Error("Nie udało się pobrać zajętych terminów.");
    }

    const result: BookedDate[] = await response.json();
    return result;
}

export async function SaveReservation(chargerId: number, start: string, end: string) {
    const response = await fetch(`${apiUrl}/api/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            chargerId,
            ownerToken: getOwnerToken(),
            start,
            end,
        }),
    });

    if (response.status === 409) {
        throw new Error("Ten termin jest już zajęty.");
    }

    if (!response.ok) {
        throw new Error("Nie udało się zapisać rezerwacji.");
    }
}

export async function LoadMyReservations() {
    const response = await fetch(`${apiUrl}/api/my-reservations`, {
        headers: {
            "X-Owner-Token": getOwnerToken(),
        },
    });

    if (!response.ok) {
        throw new Error("Nie udało się pobrać rezerwacji.");
    }

    const reservations: Reservation[] = await response.json();
    return reservations;
}

export async function CancelReservation(id: number) {
    const response = await fetch(`${apiUrl}/api/my-reservations?id=${id}`, {
        method: "DELETE",
        headers: {
            "X-Owner-Token": getOwnerToken(),
        },
    });

    if (!response.ok) {
        throw new Error("Nie udało się anulować rezerwacji.");
    }
}

export async function LoadEnergyMix() {
    const response = await fetch(`${apiUrl}/api/energy-mix`);

    if (!response.ok) {
        throw new Error("Nie udało się pobrać miksu energii.");
    }

    const days: EnergyMixDay[] = await response.json();
    return days;
}
