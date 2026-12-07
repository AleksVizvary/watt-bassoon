import { useState } from "react";
import MyReservations from "./MyReservations";
import "../styles/Header.css";

type HeaderProps = {
    onReservationChange: () => void;
};

export default function Header({ onReservationChange }: HeaderProps) {
    const [isOpen, setIsOpen] = useState(false);

    function openReservations() {
        setIsOpen(true);
    }

    function closeReservations() {
        setIsOpen(false);
    }

    return (
        <header className="header">
            <div className="header__title">
                <span>WattBassoon</span>
                <h1>Plan ładowania</h1>
                <p>Czas brytyjski</p>
            </div>

            <button type="button" onClick={openReservations}>
                Moje rezerwacje
            </button>

            {isOpen && (
                <MyReservations
                    onClose={closeReservations}
                    onCancelled={onReservationChange}
                />
            )}
        </header>
    );
}
