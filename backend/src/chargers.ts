import { pool } from "../db/database.ts";

export async function getChargers() {
    const result = await pool.query("SELECT * FROM charger");

    return result.rows;
}
