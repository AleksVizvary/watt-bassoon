// @vitest-environment jsdom

import React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LoadBookedDates } from "../src/api/backendApi";
import { Calendar as ChargingCalendar } from "../src/components/Calendar";
import type { CleanestWindow } from "../src/types/types";

vi.mock("../src/api/backendApi", () => ({
    LoadBookedDates: vi.fn(),
}));

beforeEach(function () {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-06T09:00:00Z"));
    vi.mocked(LoadBookedDates).mockReset();
    vi.mocked(LoadBookedDates).mockResolvedValue([]);
});

afterEach(function () {
    cleanup();
    vi.useRealTimers();
});

async function showCalendar(cleanestWindow: CleanestWindow | null) {
    await act(async () => {
        render(
            <ChargingCalendar
                cleanestWindow={cleanestWindow}
                selectedCharger={1}
                selectedSlots={[]}
                setSelectedSlots={vi.fn()}
            />,
        );
    });
}

test("Highlights the slots inside the cleanest window", async function () {
    await showCalendar({
        start: "2026-12-06T10:00:00Z",
        end: "2026-12-06T11:00:00Z",
        averageCleanEnergy: 80,
    });

    const slot1000 = screen.getAllByRole("button", { name: "10:00" })[0];
    const slot1030 = screen.getAllByRole("button", { name: "10:30" })[0];
    const slot1100 = screen.getAllByRole("button", { name: "11:00" })[0];

    expect(slot1000.classList.contains("cleanest")).toBe(true);
    expect(slot1030.classList.contains("cleanest")).toBe(true);
    expect(slot1100.classList.contains("cleanest")).toBe(false);
});

test("Does not highlight any slots when there is no cleanest window", async function () {
    await showCalendar(null);

    const futureSlot = screen.getAllByRole("button", { name: "10:00" })[0] as HTMLButtonElement;
    expect(futureSlot.disabled).toBe(false);
    for (const slot of screen.getAllByRole("button")) {
        expect(slot.classList.contains("cleanest")).toBe(false);
    }
});

test("Highlights slots when the cleanest window crosses midnight", async function () {
    await showCalendar({
        start: "2026-12-06T23:30:00Z",
        end: "2026-12-07T00:30:00Z",
        averageCleanEnergy: 80,
    });

    const today2330 = screen.getAllByRole("button", { name: "23:30" })[0];
    const tomorrow0000 = screen.getAllByRole("button", { name: "00:00" })[1];
    const tomorrow0030 = screen.getAllByRole("button", { name: "00:30" })[1];

    expect(today2330.classList.contains("cleanest")).toBe(true);
    expect(tomorrow0000.classList.contains("cleanest")).toBe(true);
    expect(tomorrow0030.classList.contains("cleanest")).toBe(false);
});

test("Loads booked dates for the selected charger", async function () {
    const setSelectedSlots = vi.fn();
    const { rerender } = render(
        <ChargingCalendar cleanestWindow={null} selectedCharger={null} selectedSlots={[]} setSelectedSlots={setSelectedSlots} />,
    );
    expect(LoadBookedDates).not.toHaveBeenCalled();
    expect((screen.getAllByRole("button", { name: "10:00" })[0] as HTMLButtonElement).disabled).toBe(true);

    await act(async () => {
        rerender(<ChargingCalendar cleanestWindow={null} selectedCharger={2} selectedSlots={[]} setSelectedSlots={setSelectedSlots} />);
    });
    expect(LoadBookedDates).toHaveBeenCalledWith(2);

    await act(async () => {
        rerender(<ChargingCalendar cleanestWindow={null} selectedCharger={3} selectedSlots={[]} setSelectedSlots={setSelectedSlots} />);
    });
    expect(LoadBookedDates).toHaveBeenCalledWith(3);
});

test("Marks booked slots and prevents selecting them", async function () {
    vi.mocked(LoadBookedDates).mockResolvedValue([
        { start_time: "2026-12-06T10:00:00Z", end_time: "2026-12-06T11:00:00Z" },
    ]);
    const setSelectedSlots = vi.fn();
    await act(async () => {
        render(<ChargingCalendar cleanestWindow={null} selectedCharger={1} selectedSlots={[]} setSelectedSlots={setSelectedSlots} />);
    });

    const booked = screen.getAllByRole("button", { name: "10:00" })[0] as HTMLButtonElement;
    const available = screen.getAllByRole("button", { name: "11:00" })[0] as HTMLButtonElement;
    expect(booked.classList.contains("booked")).toBe(true);
    expect(booked.disabled).toBe(true);
    expect(available.disabled).toBe(false);
    fireEvent.click(booked);
    expect(setSelectedSlots).not.toHaveBeenCalled();
});

function SelectableCalendar() {
    const [selectedSlots, setSelectedSlots] = React.useState<string[]>([]);
    return <ChargingCalendar cleanestWindow={null} selectedCharger={1} selectedSlots={selectedSlots} setSelectedSlots={setSelectedSlots} />;
}

test("Only selects adjacent slots and removes them from the ends", async function () {
    await act(async () => { render(<SelectableCalendar />); });
    const slot1000 = screen.getAllByRole("button", { name: "10:00" })[0];
    const slot1030 = screen.getAllByRole("button", { name: "10:30" })[0];
    const slot1100 = screen.getAllByRole("button", { name: "11:00" })[0];

    fireEvent.click(slot1000);
    fireEvent.click(slot1100);
    expect(slot1100.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(slot1030);
    fireEvent.click(slot1100);
    expect(slot1100.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(slot1030);
    expect(slot1030.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(slot1100);
    expect(slot1100.getAttribute("aria-pressed")).toBe("false");
    expect(slot1000.getAttribute("aria-pressed")).toBe("true");
});

test("Does not select more than six hours", async function () {
    await act(async () => { render(<SelectableCalendar />); });
    for (let slot = 20; slot < 32; slot++) {
        const hour = String(Math.floor(slot / 2)).padStart(2, "0");
        const minute = slot % 2 === 0 ? "00" : "30";
        fireEvent.click(screen.getAllByRole("button", { name: `${hour}:${minute}` })[0]);
    }
    const next = screen.getAllByRole("button", { name: "16:00" })[0];
    fireEvent.click(next);
    expect(next.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getAllByRole("button", { name: "15:30" })[0].getAttribute("aria-pressed")).toBe("true");
});
