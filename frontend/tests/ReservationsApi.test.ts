// @vitest-environment jsdom

import { afterEach, expect, test, vi } from "vitest";
import { CancelReservation, LoadMyReservations } from "../src/api/backendApi";

afterEach(function () {
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllGlobals();
});

test("Requests the user's reservations with the owner token", async function () {
    localStorage.setItem("ownerToken", "my-token");
    const reservations = [{ id: 1, name: "Charger 1", location: "Warwick", start_time: "2030-01-01T10:00:00Z", end_time: "2030-01-01T11:00:00Z" }];
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async function () { return reservations; } });
    vi.stubGlobal("fetch", fetchMock);

    expect(await LoadMyReservations()).toEqual(reservations);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/my-reservations$/);
    expect(fetchMock.mock.calls[0][1].headers["X-Owner-Token"]).toBe("my-token");
});

test("Sends the reservation ID and owner token when cancelling", async function () {
    localStorage.setItem("ownerToken", "my-token");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    await CancelReservation(7);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/my-reservations\?id=7$/);
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
    expect(fetchMock.mock.calls[0][1].headers["X-Owner-Token"]).toBe("my-token");
});

test("Reports an error when cancellation fails", async function () {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(CancelReservation(7)).rejects.toThrow("Nie udało się anulować rezerwacji.");
});
