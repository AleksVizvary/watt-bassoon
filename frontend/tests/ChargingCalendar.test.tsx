// @vitest-environment jsdom

import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import ChargingCalendar from "../src/components/ChargingCalendar.tsx";

afterEach(function () {
    cleanup();
    vi.useRealTimers();
});

test("Highlights the slots inside the cleanest window", function () {
    // Ustawiamy stałą datę, żeby wynik testu nie zależał od dnia uruchomienia.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-06T09:00:00Z"));

    const cleanestWindow = {
        start: "2026-12-06T10:00:00Z",
        end: "2026-12-06T11:00:00Z",
        averageCleanEnergy: 80,
    };

    render(<ChargingCalendar cleanestWindow={cleanestWindow} />);

    // Są trzy przyciski dla każdej godziny: dziś, jutro i pojutrze.
    // Indeks 0 oznacza pierwszy z nich, czyli dziś.
    const slot1000 = screen.getAllByRole("button", { name: "10:00" })[0];
    const slot1030 = screen.getAllByRole("button", { name: "10:30" })[0];
    const slot1100 = screen.getAllByRole("button", { name: "11:00" })[0];

    expect(slot1000.style.backgroundColor).toBe("lightgreen");
    expect(slot1030.style.backgroundColor).toBe("lightgreen");

    // 11:00 to koniec okna, więc ten kafelek nie powinien być zielony.
    expect(slot1100.style.backgroundColor).toBe("");
});

test("Does not highlight any slots when there is no cleanest window", function () {
    render(<ChargingCalendar cleanestWindow={null} />);

    const slots = screen.getAllByRole("button");

    for (const slot of slots) {
        expect(slot.style.backgroundColor).toBe("");
    }
});

test("Highlights slots when the cleanest window crosses midnight", function () {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-06T09:00:00Z"));

    const cleanestWindow = {
        start: "2026-12-06T23:30:00Z",
        end: "2026-12-07T00:30:00Z",
        averageCleanEnergy: 80,
    };

    render(<ChargingCalendar cleanestWindow={cleanestWindow} />);

    // Indeks 0 to dziś, a indeks 1 to jutro.
    const today2330 = screen.getAllByRole("button", { name: "23:30" })[0];
    const tomorrow0000 = screen.getAllByRole("button", { name: "00:00" })[1];
    const tomorrow0030 = screen.getAllByRole("button", { name: "00:30" })[1];

    expect(today2330.style.backgroundColor).toBe("lightgreen");
    expect(tomorrow0000.style.backgroundColor).toBe("lightgreen");

    // 00:30 jest końcem okna, więc nie należy już do wybranego przedziału.
    expect(tomorrow0030.style.backgroundColor).toBe("");
});
