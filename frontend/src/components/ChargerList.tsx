import { useEffect, useState } from "react";
import "../styles/ChargerList.css";

import { LoadChargersData } from "../api/backendApi";

type SelectingStateProps = {
    selectedState: boolean;
};

export type Charger = {
    id: number;
    name: string;
    location: string;
};

export default function ChargerList() {
    const [selectedName, setSelectedName] = useState<string | null>(null);
    const [chargers, setChargers] = useState<Charger[]>([]);

    return (
        <div>
            <h2>ChargerList</h2>
            <ChargerOption
                name={"Luton"}
                selected={selectedName === "Luton"}
                onSelect={setSelectedName}
            />
            <ChargerOption
                name={"Heathrow"}
                selected={selectedName === '"Heathrow"'}
                onSelect={setSelectedName}
            />
            <ChargerOption
                name={"City"}
                selected={selectedName === "City"}
                onSelect={setSelectedName}
            />
        </div>
    );
}

type ChargerOptionProps = {
    name: string;
    selected: boolean;
    onSelect: (name: string) => void;
};

function ChargerOption({ name, selected, onSelect }: ChargerOptionProps) {
    return (
        <button
            type="button"
            className={`duration-option ${selected ? "selected" : ""}`}
            aria-pressed={selected}
            onClick={() => {
                onSelect(name);
                console.log(`Szukam ladowarki na ${name}`);
            }}
        >
            {name}
        </button>
    );
}
