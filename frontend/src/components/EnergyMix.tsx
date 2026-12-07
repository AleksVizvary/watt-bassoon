import { useEffect, useState } from "react";
import { LoadEnergyMix } from "../api/backendApi";
import type { EnergyMixDay } from "../types/types";
import { showError } from "../utilities/errorUtils";

const fuelNames: Record<string, string> = {
    biomass: "Biomasa", coal: "Węgiel", imports: "Import", gas: "Gaz", nuclear: "Atom",
    other: "Inne", hydro: "Woda", solar: "Słońce", wind: "Wiatr",
};

export default function EnergyMix() {
    const [days, setDays] = useState<EnergyMixDay[] | null>(null);
    const [error, setError] = useState(false);
    useEffect(function () {
        LoadEnergyMix().then(setDays).catch(function (error) {
            setError(true);
            showError(error, "Nie udało się pobrać miksu energii.");
        });
    }, []);
    if (error) return <p>Nie udało się pobrać miksu energii.</p>;
    if (days === null) return <p>Ładowanie miksu energii...</p>;
    let bestDay = "", bestPercentage = -1;
    for (const day of days) {
        if (day.complete && day.cleanPercentage !== null && day.cleanPercentage > bestPercentage) {
            bestDay = day.date; bestPercentage = day.cleanPercentage;
        }
    }
    return <div className="energy-mix">
        <h2>Miks energetyczny</h2>
        <p>{bestDay ? `Najczystszy pełny dzień: ${bestDay}` : "Brak pełnych danych do porównania."}</p>
        {days.map(function (day, index) { return <section className={day.date === bestDay ? "energy-day best" : "energy-day"} key={day.date}>
            <h3>{["Dziś", "Jutro", "Pojutrze"][index]} — {day.date}</h3>
            {!day.complete && <p className="data-status">Niepełne dane: {day.intervals}/{day.expectedIntervals} przedziałów.</p>}
            <p className="clean-share">Czysta energia: <strong>{day.cleanPercentage === null ? "brak danych" : `${day.cleanPercentage.toFixed(1)}%`}</strong></p>
            {day.mix.map(function (source) { return <p key={source.fuel}>{fuelNames[source.fuel] ?? source.fuel}: {source.perc.toFixed(1)}%</p>; })}
        </section>; })}
    </div>;
}
