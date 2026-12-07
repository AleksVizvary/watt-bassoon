// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Header from "../src/components/Header";
import Dashboard from "../src/pages/Dashboard";
import { CancelReservation, LoadBookedDates, LoadChargersData, LoadMyReservations } from "../src/api/backendApi";

vi.mock("../src/api/backendApi", function () {
    return {
        CancelReservation: vi.fn(),
        LoadMyReservations: vi.fn(),
        LoadChargersData: vi.fn(),
        LoadBookedDates: vi.fn(),
        LoadEnergyMix: vi.fn().mockResolvedValue([]),
        LoadCleanestWindowData: vi.fn(),
        SaveReservation: vi.fn(),
    };
});

const reservation = {
    id: 7,
    name: "Charger 1",
    location: "Warwick",
    start_time: "2030-01-01T10:00:00Z",
    end_time: "2030-01-01T11:00:00Z",
};

beforeEach(function () {
    vi.mocked(LoadMyReservations).mockReset();
    vi.mocked(LoadMyReservations).mockResolvedValue([reservation]);
    vi.mocked(CancelReservation).mockReset();
    vi.mocked(CancelReservation).mockResolvedValue(undefined);
    vi.mocked(LoadChargersData).mockResolvedValue([{ id: 1, name: "Charger 1", location: "Warwick" }]);
    vi.mocked(LoadBookedDates).mockReset();
    vi.mocked(LoadBookedDates).mockResolvedValue([]);
    vi.spyOn(window, "alert").mockImplementation(function () {});
});

afterEach(function () {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
});

test("Opens the popup and displays the user's reservations", async function () {
    render(<Header onReservationChange={vi.fn()} />);
    expect(LoadMyReservations).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    expect(await screen.findByText("Charger 1 — Warwick")).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "Moje rezerwacje" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Zamknij" }));
    expect(screen.queryByRole("dialog")).toBeNull();
});

test("Shows a message when there are no reservations", async function () {
    vi.mocked(LoadMyReservations).mockResolvedValue([]);
    render(<Header onReservationChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    expect(await screen.findByText("Brak rezerwacji.")).toBeTruthy();
});

test("Shows an error when the reservations cannot be loaded", async function () {
    vi.mocked(LoadMyReservations).mockRejectedValue(new Error("Backend unavailable"));
    vi.spyOn(console, "error").mockImplementation(function () {});
    render(<Header onReservationChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    expect(await screen.findByText("Nie udało się pobrać rezerwacji.")).toBeTruthy();
    expect(screen.queryByText("Brak rezerwacji.")).toBeNull();
});

test("Cancels a reservation and reloads the list", async function () {
    vi.mocked(LoadMyReservations).mockResolvedValueOnce([reservation]).mockResolvedValueOnce([]);
    const onReservationChange = vi.fn();
    render(<Header onReservationChange={onReservationChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    fireEvent.click(await screen.findByRole("button", { name: "Anuluj" }));

    expect(await screen.findByText("Brak rezerwacji.")).toBeTruthy();
    expect(CancelReservation).toHaveBeenCalledWith(7);
    expect(window.alert).toHaveBeenCalledWith("Rezerwacja anulowana.");
    await waitFor(function () {
        expect(onReservationChange).toHaveBeenCalledTimes(1);
    });
});

test("Reloads reservations after an unconfirmed cancellation", async function () {
    vi.mocked(CancelReservation).mockRejectedValue(new Error("Connection lost"));
    vi.spyOn(console, "error").mockImplementation(function () {});
    const onReservationChange = vi.fn();
    render(<Header onReservationChange={onReservationChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    fireEvent.click(await screen.findByRole("button", { name: "Anuluj" }));

    await waitFor(function () {
        expect(LoadMyReservations).toHaveBeenCalledTimes(2);
        expect(onReservationChange).toHaveBeenCalledTimes(1);
    });
    expect(window.alert).toHaveBeenCalledWith("Nie udało się potwierdzić anulowania. Sprawdź listę.");
});

test("Refreshes the selected charger's calendar after cancellation", async function () {
    vi.mocked(LoadMyReservations).mockResolvedValueOnce([reservation]).mockResolvedValueOnce([]);
    render(<Dashboard />);

    fireEvent.click(await screen.findByRole("button", { name: "Warwick" }));
    await waitFor(function () {
        expect(LoadBookedDates).toHaveBeenCalledWith(1);
    });
    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    fireEvent.click(await screen.findByRole("button", { name: "Anuluj" }));

    await waitFor(function () {
        expect(LoadBookedDates).toHaveBeenCalledTimes(2);
        expect(LoadBookedDates).toHaveBeenLastCalledWith(1);
    });
});

test("Loads reservations again when the popup is reopened", async function () {
    vi.mocked(LoadMyReservations).mockResolvedValueOnce([reservation]).mockResolvedValueOnce([]);
    render(<Header onReservationChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    expect(await screen.findByText("Charger 1 — Warwick")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Zamknij" }));
    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));

    expect(await screen.findByText("Brak rezerwacji.")).toBeTruthy();
    expect(LoadMyReservations).toHaveBeenCalledTimes(2);
});

test("Disables cancellation while the request is in progress", async function () {
    let finishCancellation: () => void = function () {};
    vi.mocked(CancelReservation).mockImplementation(function () {
        return new Promise<void>(function (resolve) {
            finishCancellation = resolve;
        });
    });
    render(<Header onReservationChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Moje rezerwacje" }));
    const cancelButton = await screen.findByRole("button", { name: "Anuluj" }) as HTMLButtonElement;
    fireEvent.click(cancelButton);
    expect(cancelButton.disabled).toBe(true);

    finishCancellation();
    await waitFor(function () {
        expect(cancelButton.disabled).toBe(false);
    });
});
