import { test } from "node:test";
import assert from "node:assert/strict";

import { findCleanestWindow } from "../src/findCleanestWindow.ts";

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
