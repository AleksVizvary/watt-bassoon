import { useState } from "react";
import "../styles/ChargingPlanner.css";

type CleanestWindow = {
  start: string;
  end: string;
  averageCleanEnergy: number;
};

type ChargingPlannerProps = {
  onResult: (result: CleanestWindow | null) => void;
};

export default function ChargingPlanner({ onResult }: ChargingPlannerProps) {
  const [selectedHours, setSelectedHours] = useState<number | null>(null);

  return (
    <div>
      <h2>ChargingPlanner</h2>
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
  async function handleClick() {
    if (selectedHours === null) return;

    try {
      const response = await fetch(
        `http://localhost:3000/api/cleanest-window?hours=${selectedHours}`,
      );

      if (!response.ok) {
        throw new Error("Błąd backendu");
      }

      const result: CleanestWindow | null = await response.json();

      onResult(result);

      if (result === null) {
        alert("Nie znaleziono pełnego okna w dostępnych danych.");
      }
    } catch (error) {
      console.error(error);
      alert("Nie udało się znaleźć okna. Sprawdź, czy backend działa.");
    }
  }

  return (
    <button
      type="button"
      disabled={selectedHours === null}
      onClick={handleClick}
    >
      Znajdź najczystsze okno
    </button>
  );
}
