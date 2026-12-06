import Header from "../components/Header";
import EnergyMix from "../components/EnergyMix";
import ChargingPlanner from "../components/ChargingPlanner";
import ChargerList from "../components/ChargerList";
import { Calendar as ChargingCalendar } from "../components/Calendar";
import BookingSummary from "../components/BookingSummary";
import { useState } from "react";

import type { BookedDate, CleanestWindow } from "../types/types";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const [cleanestWindow, setCleanestWindow] = useState<CleanestWindow | null>(null);
    const [selectedCharger, setSelectedCharger] = useState<number | null>(null);
    const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
    const [calendarVersion, setCalendarVersion] = useState(0);
    function selectCharger(id: number) {
        if (id === selectedCharger) return;

        setSelectedCharger(id);
        setSelectedSlots([]);
    }
    return (
        <div className="dashboard">
            <div className="dashboard__header">
                <Header />
            </div>

            <div className="dashboard__energy">
                <EnergyMix />
            </div>

            <div className="dashboard__planner">
                <ChargingPlanner onResult={setCleanestWindow} />
                {cleanestWindow && <p>Średni udział czystej energii: {cleanestWindow.averageCleanEnergy.toFixed(1)}%</p>}
            </div>

            <div className="dashboard__chargers">
                <ChargerList
                    selectedCharger={selectedCharger}
                    onSelectCharger={selectCharger}
                />
            </div>

            <div className="dashboard__calendar">
                <ChargingCalendar
                    key={`${selectedCharger ?? "none"}-${calendarVersion}`}
                    cleanestWindow={cleanestWindow}
                    selectedCharger={selectedCharger}
                    selectedSlots={selectedSlots}
                    setSelectedSlots={setSelectedSlots}
                />
            </div>

            <div className="dashboard__summary">
                <BookingSummary
                    selectedCharger={selectedCharger}
                    selectedSlots={selectedSlots}
                    onBooked={() => { setSelectedSlots([]); setCalendarVersion((version) => version + 1); }}
                />
            </div>
        </div>
    );
}
