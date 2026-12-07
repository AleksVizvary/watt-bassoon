import { ReactElement, useEffect, useState } from "react";
import { LoadChargersData } from "../api/backendApi";
import type { Charger } from "../types/types";
import { showError } from "../utilities/errorUtils";

import "../styles/ChargerList.css";

type ChargerListProps = {
    selectedCharger: number | null;
    onSelectCharger: (id: number) => void;
};

export default function ChargerList({
    selectedCharger,
    onSelectCharger,
}: ChargerListProps) {
    const [chargers, setCharger] = useState<Charger[]>([]);

    function ExistingChargers() {
        LoadChargersData()
            .then(setCharger)
            .catch(function (error) {
                showError(error, "Nie udało się pobrać ładowarek.");
            });
    }

    useEffect(ExistingChargers, []);
    const chargerOptions: ReactElement[] = [];
    for (const charger of chargers) {
        chargerOptions.push(
            <ChargerOption
                key={charger.id}
                id={charger.id}
                name={charger.location}
                selected={selectedCharger === charger.id}
                onSelect={onSelectCharger}
            />,
        );
    }
    return (
        <div>
            <h2>Wybierz ładowarkę</h2>
            <p>Wybierz punkt, aby zobaczyć dostępne terminy.</p>
            {chargerOptions}
        </div>
    );
}

type ChargerOptionProps = {
    id: number;
    name: string;
    selected: boolean;
    onSelect: (id: number) => void;
};

function ChargerOption({ id, name, selected, onSelect }: ChargerOptionProps) {
    return (
        <button
            type="button"
            className={`duration-option ${selected ? "selected" : ""}`}
            aria-pressed={selected}
            onClick={() => {
                onSelect(id);
                console.log(`Szukam ladowarki na ${name}`);
            }}
        >
            {name}
        </button>
    );
}
