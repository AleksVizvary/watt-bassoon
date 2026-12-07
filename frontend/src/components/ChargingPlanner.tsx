import { useState } from "react";
import "../styles/ChargingPlanner.css";
import { LoadCleanestWindowData } from "../api/backendApi";
import { showError } from "../utilities/errorUtils";

import type { CleanestWindow } from "../types/types";

type ChargingPlannerProps = {
    onResult: (result: CleanestWindow | null) => void;
};

export default function ChargingPlanner({ onResult }: ChargingPlannerProps) {
    const [selectedHours, setSelectedHours] = useState<number | null>(null);

    return (
        <div>
            <h2>Zaplanuj ładowanie</h2>
            <p>Wybierz długość ładowania</p>
            <DurationOption
                hours={1}
                selected={selectedHours === 1}
                onSelect={setSelectedHours}
            />
            <DurationOption
                hours={2}
                selected={selectedHours === 2}
                onSelect={setSelectedHours}
            />
            <DurationOption
                hours={3}
                selected={selectedHours === 3}
                onSelect={setSelectedHours}
            />
            <DurationOption
                hours={4}
                selected={selectedHours === 4}
                onSelect={setSelectedHours}
            />
            <DurationOption
                hours={5}
                selected={selectedHours === 5}
                onSelect={setSelectedHours}
            />
            <DurationOption
                hours={6}
                selected={selectedHours === 6}
                onSelect={setSelectedHours}
            />
            <FindCleanestWindowButton
                selectedHours={selectedHours}
                onResult={onResult}
            />
        </div>
    );
}

type DurationOptionProps = {
    hours: number;
    selected: boolean;
    onSelect: (hours: number) => void;
};

function DurationOption({ hours, selected, onSelect }: DurationOptionProps) {
    return (
        <button
            type="button"
            className={`duration-option ${selected ? "selected" : ""}`}
            aria-pressed={selected}
            onClick={() => {
                onSelect(hours);
                console.log("Kliknięto ", hours);
            }}
        >
            {hours} h
        </button>
    );
}

type FindCleanestWindowButtonProps = {
    selectedHours: number | null;
    onResult: (result: CleanestWindow | null) => void;
};

function FindCleanestWindowButton({
    selectedHours,
    onResult,
}: FindCleanestWindowButtonProps) {
    return (
        <button
            type="button"
            className="primary-button"
            disabled={selectedHours === null}
            onClick={handleFindCleanestWindow.bind(null, {
                selectedHours,
                onResult,
            })}
        >
            Znajdź najczystsze okno
        </button>
    );
}

async function handleFindCleanestWindow({
    selectedHours,
    onResult,
}: FindCleanestWindowButtonProps) {
    if (selectedHours === null) return;

    try {
        const result = await LoadCleanestWindowData(selectedHours);
        onResult(result);

        if (result === null) {
            alert("Nie znaleziono pełnego okna w dostępnych danych.");
        }
    } catch (error) {
        showError(error, "Nie udało się znaleźć najczystszego okna.");
    }
}
