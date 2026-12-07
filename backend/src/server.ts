import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { findCleanestWindow } from "./cleanestWindow.ts";
import { getEnergyMix } from "./energyMix.ts";
import { getChargersList, getChargersDates } from "./chargerQueries.ts";
import { handleReservationRequest, getMyReservations, deleteMyReservation } from "./reservations.ts";

if (import.meta.main) {
    const port = Number(process.env.PORT ?? 3000);
    createServer(handleRequest).listen(port, "0.0.0.0", () => {
        console.log(`Backend działa na porcie ${port}`);
    });
}

export async function handleRequest(req: IncomingMessage, res: ServerResponse) {
    res.setHeader("Access-Control-Allow-Origin", process.env.FRONTEND_URL ?? "http://localhost:5173");

    if (req.method === "OPTIONS") {
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Owner-Token");
        res.writeHead(204);
        res.end();
        return;
    }

    const url = new URL(req.url ?? "/", "http://localhost:3000");

    if (req.method === "GET" && url.pathname === "/api/my-reservations") {
        await handleMyReservationsRequest(req, res);
        return;
    }

    if (req.method === "DELETE" && url.pathname === "/api/my-reservations") {
        await handleDeleteReservationRequest(req, res, url);
        return;
    }

    if (req.method === "POST" && url.pathname === "/api/reservations") {
        await handleReservationRequest(req, res);
        return;
    }

    if (req.method === "GET" && url.pathname === "/api/reservations") {
        await handleChargerDatesRequest(res, url);
        return;
    }

    if (req.method === "GET" && url.pathname === "/api/chargers") {
        await handleChargerRequest(res);
        return;
    }

    if (req.method === "GET" && url.pathname === "/api/energy-mix") {
        await handleEnergyMixRequest(res);
        return;
    }

    if (req.method === "GET" && url.pathname === "/api/cleanest-window") {
        await handleCleanestDayRequest(res, url);
        return;
    }

    res.writeHead(404);
    res.end("Nie znaleziono endpointu");
}

async function handleMyReservationsRequest(req: IncomingMessage, res: ServerResponse) {
    const ownerToken = req.headers["x-owner-token"];
    if (typeof ownerToken !== "string" || !ownerToken.trim()) {
        res.writeHead(400);
        res.end("Brak identyfikatora użytkownika.");
        return;
    }

    try {
        const reservations = await getMyReservations(ownerToken);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(reservations));
    } catch (error) {
        console.error("Error fetching reservations:", error);
        res.writeHead(500);
        res.end("Nie udało się pobrać rezerwacji.");
    }
}

async function handleDeleteReservationRequest(req: IncomingMessage, res: ServerResponse, url: URL) {
    const ownerToken = req.headers["x-owner-token"];
    const id = Number(url.searchParams.get("id"));
    if (typeof ownerToken !== "string" || !ownerToken.trim() || !Number.isInteger(id) || id < 1) {
        res.writeHead(400);
        res.end("Nieprawidłowe dane rezerwacji.");
        return;
    }

    try {
        const deleted = await deleteMyReservation(id, ownerToken);
        res.writeHead(deleted ? 204 : 404);
        res.end();
    } catch (error) {
        console.error("Error fetching chargers:", error);
        res.writeHead(500);
        res.end("Nie udało się anulować rezerwacji.");
    }
}

async function handleEnergyMixRequest(res: ServerResponse) {
    try {
        const days = await getEnergyMix();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(days));
    } catch (error) {
        console.error("Error fetching energy mix:", error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nie udało się pobrać miksu energii." }));
    }
}

async function handleChargerRequest(res: ServerResponse<IncomingMessage>) {
    try {
        const chargers = await getChargersList();

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(chargers));
    } catch (error) {
        console.error(error);

        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nie udało się pobrać ładowarek." }));
    }
}

async function handleChargerDatesRequest(
    res: ServerResponse<IncomingMessage>,
    url: URL,
) {
    try {
        const chargerID: number = Number(url.searchParams.get("chargerId"));
        const { from, to } = NowPlusTwoDays();
        const chargers_dates = await getChargersDates(chargerID, from, to);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(chargers_dates));
    } catch (error) {
        console.error("Error fetching charger availability:", error);

        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(
            JSON.stringify({ error: "Nie udało się pobrać terminów ładowarek." }),
        );
    }
}

async function handleCleanestDayRequest(
    res: ServerResponse<IncomingMessage>,
    url: URL,
) {
    const hours: number = Number(url.searchParams.get("hours"));

    if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Wybierz od 1 do 6 godzin." }));
        return;
    }

    try {
        const now = new Date();
        const from = now.toISOString().slice(0, 16) + "Z";
        const to = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16) + "Z";

        const result = await findCleanestWindow(hours, from, to);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
    } catch (error) {
        console.error("Error finding cleanest window:", error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nie udało się obliczyć okna." }));
    }
}

function NowPlusTwoDays() {
    const now = new Date();
    const end = new Date(now);

    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() + 3);

    const from = now.toISOString().slice(0, 16) + "Z";
    const to = end.toISOString().slice(0, 16) + "Z";
    return { from, to };
}
