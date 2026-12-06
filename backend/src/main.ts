import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { findCleanestWindow } from "./findCleanestWindow.ts";
import { getChargers } from "./chargers.ts";
createServer(handleRequest).listen(3000, () => {
    console.log("Backend działa: http://localhost:3000");
});

async function handleRequest(req: IncomingMessage, res: ServerResponse) {
    // Na czas lokalnej pracy frontend i backend działają na różnych portach.
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");

    const url = new URL(req.url ?? "/", "http://localhost:3000");

    if (req.method === "GET" && url.pathname === "/api/chargers") {
        await handleChargerRequest(res);
        return;
    }

    if (req.method === "GET" && url.pathname === "/api/cleanest-window") {
        await handleCleanestDayRequest(res, url);
        return;
    }

    res.writeHead(404);
    res.end("Nie znaleziono endpointu");
}

async function handleChargerRequest(res: ServerResponse<IncomingMessage>) {
    try {
        const chargers = await getChargers();

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(chargers));
    } catch (error) {
        console.error(error);

        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nie udało się pobrać ładowarek." }));
    }
}

async function handleCleanestDayRequest(
    res: ServerResponse<IncomingMessage>,
    url: URL,
) {
    const hours = Number(url.searchParams.get("hours"));

    if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Wybierz od 1 do 6 godzin." }));
        return;
    }

    try {
        const now = new Date();
        const end = new Date(now);

        // Działa w czasie brytyjskim, jeśli uruchomimy Node z TZ=Europe/London.
        end.setHours(0, 0, 0, 0);
        end.setDate(end.getDate() + 3);

        const from = now.toISOString().slice(0, 16) + "Z";
        const to = end.toISOString().slice(0, 16) + "Z";

        const result = await findCleanestWindow(hours, from, to);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
    } catch (error) {
        console.error(error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Nie udało się obliczyć okna." }));
    }
}
