import { pool } from "../db/database.ts";

export async function getChargersList() {
    const result = await pool.query("SELECT * FROM charger");

    return result.rows;
}

export async function getChargersDates(chargerID: number, from: string, to: string) {
    const result = await pool.query("SELECT start_time, end_time\n" + "FROM reservation\n" + "WHERE charger_id = $1\n" + "  AND start_time < $3\n" + "  AND end_time > $2;", [chargerID, from, to]);

    return result.rows;
}
