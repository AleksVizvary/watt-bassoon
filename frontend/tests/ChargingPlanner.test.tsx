// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import ChargingPlanner from "../src/components/ChargingPlanner";
import { LoadCleanestWindowData } from "../src/api/backendApi";

vi.mock("../src/api/backendApi", () => ({
    LoadCleanestWindowData: vi.fn(),
}));

afterEach(function () {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
});

test("Requires a duration before searching", function () {
    render(<ChargingPlanner onResult={vi.fn()} />);
    const search = screen.getByRole("button", { name: "Znajdź najczystsze okno" }) as HTMLButtonElement;
    expect(search.disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "3 h" }));
    expect(search.disabled).toBe(false);
});

test("Requests the selected duration and passes the result back", async function () {
    const result = {
        start: "2030-01-01T10:00:00Z",
        end: "2030-01-01T13:00:00Z",
        averageCleanEnergy: 80,
    };
    vi.mocked(LoadCleanestWindowData).mockResolvedValue(result);
    const onResult = vi.fn();
    render(<ChargingPlanner onResult={onResult} />);

    fireEvent.click(screen.getByRole("button", { name: "3 h" }));
    fireEvent.click(screen.getByRole("button", { name: "Znajdź najczystsze okno" }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith(result));
    expect(LoadCleanestWindowData).toHaveBeenCalledWith(3);
});

test("Informs the user when no complete window is available", async function () {
    vi.mocked(LoadCleanestWindowData).mockResolvedValue(null);
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    const onResult = vi.fn();
    render(<ChargingPlanner onResult={onResult} />);

    fireEvent.click(screen.getByRole("button", { name: "1 h" }));
    fireEvent.click(screen.getByRole("button", { name: "Znajdź najczystsze okno" }));

    await waitFor(() => expect(alert).toHaveBeenCalledWith("Nie znaleziono pełnego okna w dostępnych danych."));
    expect(onResult).toHaveBeenCalledWith(null);
});
