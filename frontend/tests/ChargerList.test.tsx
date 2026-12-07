// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import ChargerList from "../src/components/ChargerList";
import { LoadChargersData } from "../src/api/backendApi";

vi.mock("../src/api/backendApi", () => ({
    LoadChargersData: vi.fn(),
}));

beforeEach(function () {
    vi.mocked(LoadChargersData).mockResolvedValue([
        { id: 1, name: "Charger 1", location: "Coventry" },
        { id: 2, name: "Charger 2", location: "Warwick" },
        { id: 3, name: "Charger 3", location: "London" },
    ]);
});

afterEach(function () {
    cleanup();
    vi.clearAllMocks();
});

test("Displays the chargers returned by the backend", async function () {
    render(<ChargerList selectedCharger={null} onSelectCharger={vi.fn()} />);

    expect(await screen.findByRole("button", { name: "Coventry" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Warwick" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "London" })).toBeTruthy();
});

test("Selects a charger and marks the selected charger", async function () {
    const onSelectCharger = vi.fn();
    const { rerender } = render(
        <ChargerList selectedCharger={null} onSelectCharger={onSelectCharger} />,
    );
    const charger = await screen.findByRole("button", { name: "Warwick" });

    fireEvent.click(charger);
    expect(onSelectCharger).toHaveBeenCalledWith(2);

    rerender(<ChargerList selectedCharger={2} onSelectCharger={onSelectCharger} />);
    expect(charger.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Coventry" }).getAttribute("aria-pressed")).toBe("false");
});
