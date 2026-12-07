import { pool } from "../db/database.ts";
import type { IncomingMessage, ServerResponse } from "node:http";

export async function handleReservationRequest(req: IncomingMessage, res: ServerResponse) {
    let body = "";
    for await (const chunk of req) body += chunk;

    let reservation;
    try {
        reservation = JSON.parse(body);
    } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nieprawidłowe dane rezerwacji." }));
        return;
    }

    const { chargerId, ownerToken, start, end } = reservation ?? {};
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const timezone = /(Z|[+-]\d{2}:\d{2})$/i;

    if (!Number.isInteger(chargerId) || chargerId < 1 || typeof ownerToken !== "string" || !uuid.test(ownerToken) || typeof start !== "string" || !timezone.test(start) || typeof end !== "string" || !timezone.test(end)) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nieprawidłowe dane rezerwacji." }));
        return;
    }

    const startTime = Date.parse(start);
    const endTime = Date.parse(end);
    const hours = (endTime - startTime) / (60 * 60 * 1000);

    if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || startTime < Date.now() || startTime % (30 * 60 * 1000) !== 0 || !Number.isInteger(hours) || hours < 1 || hours > 6) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Wybierz przyszły termin od 1 do 6 pełnych godzin." }));
        return;
    }

    try {
        const result = await pool.query("INSERT INTO reservation (charger_id, owner_token, start_time, end_time) VALUES ($1, $2, $3, $4) RETURNING id, charger_id, start_time, end_time", [chargerId, ownerToken, start, end]);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result.rows[0]));
    } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error) {
            if (error.code === exclusion_violation) {
                // Naruszono ograniczenie EXCLUDE
                res.writeHead(409, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Ten termin jest już zajęty." }));
                return;
            }

            if (error.code === foreign_key_violation) {
                // Naruszono klucz obcy
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Nie znaleziono ładowarki." }));
                return;
            }
        }
        console.error("Error creating reservation:", error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nie udało się zapisać rezerwacji." }));
    }
}

const exclusion_violation: string = "23P01";
const foreign_key_violation: string = "23503";

export async function getMyReservations(ownerToken: string) {
    const result = await pool.query(
        `SELECT
            reservation.id,
            charger.name,
            charger.location,
            reservation.start_time,
            reservation.end_time
        FROM reservation
        JOIN charger ON reservation.charger_id = charger.id
        WHERE reservation.owner_token = $1
        ORDER BY reservation.start_time`,
        [ownerToken],
    );

    return result.rows;
}

export async function deleteMyReservation(id: number, ownerToken: string) {
    const result = await pool.query(
        `DELETE FROM reservation
        WHERE id = $1 AND owner_token = $2
        RETURNING id`,
        [id, ownerToken],
    );

    return result.rows.length > 0;
}
