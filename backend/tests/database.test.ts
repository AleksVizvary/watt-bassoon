import { test } from "node:test";
import assert from "node:assert/strict";

import { getChargersList } from "../src/chargerQueries.ts";
import { pool } from "../db/database.ts";

test("Gets chargers from the database", async function () {
    try {
        const chargers = await getChargersList();

        assert.ok(chargers.length >= 3);
    } finally {
        await pool.end();
    }
});
