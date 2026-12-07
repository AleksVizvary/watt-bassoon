import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { pool } from "../db/database.ts";
import { handleRequest } from "../src/server.ts";

const server = createServer(handleRequest);
let apiUrl: string;

before(async function () {
    await new Promise<void>(function (resolve) {
        server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();
    if (address === null || typeof address === "string") throw new Error("Nie udało się uruchomić serwera testowego.");
    apiUrl = `http://127.0.0.1:${address.port}/api/my-reservations`;
});

after(async function () {
    await new Promise<void>(function (resolve, reject) {
        server.close(function (error) {
            if (error) reject(error);
            else resolve();
        });
    });
    await pool.end();
});

test("Returns reservations for the requested owner", async function (t) {
    const reservations = [{
        id: 7,
        name: "Charger 1",
        location: "Warwick",
        start_time: "2030-01-01T10:00:00Z",
        end_time: "2030-01-01T11:00:00Z",
    }];
    t.mock.method(pool, "query", async function (sql: string, parameters: (string | number)[]) {
        assert.match(String(sql), /reservation\.owner_token\s*=\s*\$1/i);
        assert.deepEqual(parameters, ["owner-1"]);
        return { rows: reservations };
    });

    const response = await fetch(apiUrl, { headers: { "X-Owner-Token": "owner-1" } });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), reservations);
});

test("Returns an empty list when the owner has no reservations", async function (t) {
    t.mock.method(pool, "query", async function () { return { rows: [] }; });

    const response = await fetch(apiUrl, { headers: { "X-Owner-Token": "owner-1" } });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
});

test("Rejects a missing owner token before querying the database", async function (t) {
    const query = t.mock.method(pool, "query", async function () { return { rows: [] }; });

    const response = await fetch(apiUrl);
    assert.equal(response.status, 400);
    assert.equal(query.mock.calls.length, 0);
});

test("Only the owner can cancel a reservation", async function (t) {
    let exists = true;
    t.mock.method(pool, "query", async function (sql: string, parameters: (string | number)[]) {
        assert.match(String(sql), /id\s*=\s*\$1\s+AND\s+owner_token\s*=\s*\$2/i);
        if (parameters[0] === 7 && parameters[1] === "owner-1" && exists) {
            exists = false;
            return { rows: [{ id: 7 }] };
        }
        return { rows: [] };
    });

    const otherOwner = await fetch(`${apiUrl}?id=7`, {
        method: "DELETE",
        headers: { "X-Owner-Token": "owner-2" },
    });
    assert.equal(otherOwner.status, 404);
    assert.equal(exists, true);

    const owner = await fetch(`${apiUrl}?id=7`, {
        method: "DELETE",
        headers: { "X-Owner-Token": "owner-1" },
    });
    assert.equal(owner.status, 204);
    assert.equal(exists, false);
});

test("Rejects invalid cancellation requests before querying the database", async function (t) {
    const query = t.mock.method(pool, "query", async function () { return { rows: [] }; });

    const missingToken = await fetch(`${apiUrl}?id=7`, { method: "DELETE" });
    assert.equal(missingToken.status, 400);

    for (const id of ["", "abc", "-1", "1.5"]) {
        const response = await fetch(`${apiUrl}?id=${id}`, {
            method: "DELETE",
            headers: { "X-Owner-Token": "owner-1" },
        });
        assert.equal(response.status, 400);
    }
    assert.equal(query.mock.calls.length, 0);
});

test("Reports a database error when loading or cancelling", async function (t) {
    t.mock.method(pool, "query", async function () { throw new Error("Database unavailable"); });
    t.mock.method(console, "error", function () {});
    const headers = { "X-Owner-Token": "owner-1" };

    assert.equal((await fetch(apiUrl, { headers })).status, 500);
    assert.equal((await fetch(`${apiUrl}?id=7`, { method: "DELETE", headers })).status, 500);
});

test("Allows the browser to send the owner token and DELETE requests", async function () {
    const response = await fetch(apiUrl, {
        method: "OPTIONS",
        headers: {
            Origin: "http://localhost:5173",
            "Access-Control-Request-Method": "DELETE",
            "Access-Control-Request-Headers": "x-owner-token",
        },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.match(response.headers.get("access-control-allow-methods") ?? "", /DELETE/);
    assert.match(response.headers.get("access-control-allow-headers") ?? "", /X-Owner-Token/i);
});

test("Uses the configured frontend origin for CORS", async function () {
    const previous = process.env.FRONTEND_URL;
    process.env.FRONTEND_URL = "https://watt-bassoon.example";
    try {
        const response = await fetch(apiUrl, { method: "OPTIONS" });
        assert.equal(response.status, 204);
        assert.equal(response.headers.get("access-control-allow-origin"), process.env.FRONTEND_URL);
    } finally {
        if (previous === undefined) delete process.env.FRONTEND_URL;
        else process.env.FRONTEND_URL = previous;
    }
});
