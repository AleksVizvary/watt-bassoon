import Header from "../components/Header";
import EnergyMix from "../components/EnergyMix";
import ChargingPlanner from "../components/ChargingPlanner";
import ChargerList from "../components/ChargerList";
import ChargingCalendar from "../components/ChargingCalendar";
import BookingSummary from "../components/BookingSummary";
import { useState } from "react";

type CleanestWindow = {
  start: string;
  end: string;
  averageCleanEnergy: number;
};
import "../styles/Dashboard.css";

export default function Dashboard() {
  const [cleanestWindow, setCleanestWindow] = useState<CleanestWindow | null>(
    null,
  );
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
      </div>

      <div className="dashboard__chargers">
        <ChargerList />
      </div>

      <div className="dashboard__calendar">
        <ChargingCalendar cleanestWindow={cleanestWindow} />
      </div>

      <div className="dashboard__summary">
        <BookingSummary />
      </div>
    </div>
  );
}
