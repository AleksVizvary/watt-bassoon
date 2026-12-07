import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import type { IncomingMessage, ServerResponse } from "node:http";
import { pool } from "../db/database.ts";
import { handleReservationRequest } from "../src/reservations.ts";

const reservation = {
    chargerId: 1,
    ownerToken: "12345678-1234-4123-8123-123456789abc",
    start: "2099-01-01T10:00:00Z",
    end: "2099-01-01T12:00:00Z",
};

async function send(body: string) {
    const request = Readable.from([body]) as IncomingMessage;
    const response = {
        status: 0,
        body: "",
        writeHead(status: number) { this.status = status; },
        end(body: string) { this.body = body; },
    };
    await handleReservationRequest(request, response as unknown as ServerResponse);
    return { status: response.status, body: JSON.parse(response.body) };
}

test("Saves the reservation with the session identifier", async (t) => {
    const row = { id: 1, charger_id: 1, start_time: reservation.start, end_time: reservation.end };
    const query = t.mock.method(pool, "query", async () => ({ rows: [row] }));

    const result = await send(JSON.stringify(reservation));
    assert.equal(result.status, 201);
    assert.deepEqual(result.body, row);
    assert.deepEqual(query.mock.calls[0].arguments[1], [1, reservation.ownerToken, reservation.start, reservation.end]);
});

test("Rejects invalid reservation data before querying the database", async (t) => {
    const query = t.mock.method(pool, "query", async () => ({ rows: [] }));
    const cases = [
        { ...reservation, ownerToken: "" },
        { ...reservation, chargerId: null },
        { ...reservation, start: "2099-01-01T10:00:00" },
        { ...reservation, start: "2099-01-01T10:15:00Z" },
        { ...reservation, end: "2099-01-01T10:30:00Z" },
        { ...reservation, start: "2000-01-01T10:00:00Z", end: "2000-01-01T12:00:00Z" },
    ];
    for (const data of cases) assert.equal((await send(JSON.stringify(data))).status, 400);
    assert.equal((await send("{" )).status, 400);
    assert.equal(query.mock.calls.length, 0);
});

test("Returns a conflict when the database reports an overlapping reservation", async (t) => {
    t.mock.method(pool, "query", async () => { throw Object.assign(new Error(), { code: "23P01" }); });
    const result = await send(JSON.stringify(reservation));
    assert.equal(result.status, 409);
});

test("Rejects an unknown charger", async (t) => {
    t.mock.method(pool, "query", async () => { throw Object.assign(new Error(), { code: "23503" }); });
    const result = await send(JSON.stringify(reservation));
    assert.equal(result.status, 400);
});
