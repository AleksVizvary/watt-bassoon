import type { Charger } from "../components/ChargerList.tsx";
import type { CleanestWindow } from "../components/ChargingPlanner.tsx";

const apiUrl = import.meta.env.VITE_API_URL;

export async function LoadChargersData() {
    const response = await fetch(`${apiUrl}/api/chargers`);

    if (!response.ok) {
        throw new Error("Nie udalo sie pobrac listy ladowarek");
    }

    const chargers: Charger[] = await response.json();
    return chargers;
}

export async function LoadCleanestWindowData(selectedHours: number) {
    const response = await fetch(
        `${apiUrl}/api/cleanest-window?hours=${selectedHours}`,
    );

    if (!response.ok) {
        throw new Error("Błąd backendu");
    }

    const result: CleanestWindow | null = await response.json();
    return result;
}
