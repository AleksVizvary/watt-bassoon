import { test } from "node:test";
import assert from "node:assert/strict";

import { findCleanestWindow } from "../src/cleanestWindow.ts";

test("Rejects charging time if 0 hours given", async () => {
    await assert.rejects(
        findCleanestWindow(0, "2026-12-05T00:00Z", "2026-12-07T00:00Z"),
    );
});

test("Finds a charging window using real API data", async () => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const from = now.toISOString().slice(0, 16) + "Z";
    const to = tomorrow.toISOString().slice(0, 16) + "Z";

    const result = await findCleanestWindow(1, from, to);

    console.log("Wynik z API:", result);

    assert.notEqual(result, null);
});


// Stałe dane zamiast rzeczywistego API pozwalają sprawdzić wynik niezależnie od sieci.
function slot(from: string, cleanPercentage: number) {
    const end = new Date(Date.parse(from) + 30 * 60 * 1000).toISOString();
    return {
        from,
        to: end,
        generationmix: [
            { fuel: "biomass", perc: cleanPercentage },
            { fuel: "nuclear", perc: 0 },
            { fuel: "hydro", perc: 0 },
            { fuel: "wind", perc: 0 },
            { fuel: "solar", perc: 0 },
            { fuel: "gas", perc: 100 - cleanPercentage },
        ],
    };
}

const from = "2099-01-01T00:00:00Z";
const to = "2099-01-03T00:00:00Z";

test("Rejects durations over six hours and partial hours", async () => {
    await assert.rejects(findCleanestWindow(7, from, to));
    await assert.rejects(findCleanestWindow(1.5, from, to));
});

test("Finds the consecutive window with the highest clean energy average", async (t) => {
    const data = [
        slot("2099-01-01T10:00:00Z", 10),
        slot("2099-01-01T10:30:00Z", 30),
        slot("2099-01-01T11:00:00Z", 70),
        slot("2099-01-01T11:30:00Z", 90),
    ];
    t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ data }) }));

    assert.deepEqual(await findCleanestWindow(1, from, to), {
        start: "2099-01-01T11:00:00Z",
        end: "2099-01-01T12:00:00.000Z",
        averageCleanEnergy: 80,
    });
});

test("Finds a window that crosses midnight", async (t) => {
    const data = [slot("2099-01-01T23:30:00Z", 40), slot("2099-01-02T00:00:00Z", 60)];
    t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ data }) }));

    assert.deepEqual(await findCleanestWindow(1, from, to), {
        start: "2099-01-01T23:30:00Z",
        end: "2099-01-02T00:30:00.000Z",
        averageCleanEnergy: 50,
    });
});

test("Does not combine intervals when there is a gap", async (t) => {
    const data = [slot("2099-01-01T10:00:00Z", 40), slot("2099-01-01T11:00:00Z", 60)];
    t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ data }) }));

    assert.equal(await findCleanestWindow(1, from, to), null);
});

test("Does not use intervals with incomplete clean energy data", async (t) => {
    const incomplete = slot("2099-01-01T10:30:00Z", 60);
    incomplete.generationmix = incomplete.generationmix.filter((source) => source.fuel !== "solar");
    const data = [slot("2099-01-01T10:00:00Z", 40), incomplete];
    t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ data }) }));

    assert.equal(await findCleanestWindow(1, from, to), null);
});

test("Reports an error when the energy API is unavailable", async (t) => {
    t.mock.method(globalThis, "fetch", async () => ({ ok: false }));
    await assert.rejects(findCleanestWindow(1, from, to), /Nie udało się pobrać danych/);
});

test("Adds all clean sources without counting gas", async (t) => {
    const data = [slot("2099-01-01T10:00:00Z", 0), slot("2099-01-01T10:30:00Z", 0)];
    for (const interval of data) {
        interval.generationmix = [
            { fuel: "biomass", perc: 10 },
            { fuel: "nuclear", perc: 20 },
            { fuel: "hydro", perc: 5 },
            { fuel: "wind", perc: 25 },
            { fuel: "solar", perc: 10 },
            { fuel: "gas", perc: 30 },
        ];
    }
    t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ data }) }));

    assert.equal((await findCleanestWindow(1, from, to))?.averageCleanEnergy, 70);
});

test("Skips a window that starts in the past", async (t) => {
    const data = [slot("2000-01-01T10:00:00Z", 90), slot("2000-01-01T10:30:00Z", 90)];
    t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ data }) }));

    assert.equal(await findCleanestWindow(1, from, to), null);
});
