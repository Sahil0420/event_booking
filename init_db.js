import { pool } from './app/database.js';

async function initDb() {
    const client = await pool.connect();
    try {
        console.log("Resetting database schema...");

        await client.query(`
      DROP TABLE IF EXISTS bookings CASCADE;
      DROP TABLE IF EXISTS events CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);

        await client.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('organizer', 'customer'))
      );

      CREATE TABLE events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        total_tables INTEGER NOT NULL,
        organizer_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL
      );

      CREATE TABLE bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE NOT NULL,
        tables_booked INTEGER NOT NULL
      );
    `);

        console.log("Postgres relational schema built successfully!");
    } catch (err) {
        console.error("Schema build failed:", err);
    } finally {
        client.release();
        await pool.end();
    }
}

initDb();