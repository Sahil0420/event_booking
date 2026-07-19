import { pool } from '../database.js';

export const eventService = {
    async createEvent(title, description, totalTables, organizerId) {
        const res = await pool.query(
            'INSERT INTO events (title, description, total_tables, organizer_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [title, description, totalTables, organizerId]
        );
        return res.rows[0];
    },

    async updateEvent(id, title, description, totalTables) {
        const res = await pool.query(
            'UPDATE events SET title = $1, description = $2, total_tables = $3 WHERE id = $4 RETURNING *',
            [title, description, totalTables, id]
        );
        return res.rows[0];
    },

    async getAllEvents() {
        const res = await pool.query('SELECT * FROM events');
        return res.rows;
    },

    async createBooking(userId, eventId, tablesBooked) {
        const res = await pool.query(
            'INSERT INTO bookings (user_id, event_id, tables_booked) VALUES ($1, $2, $3) RETURNING *',
            [userId, eventId, tablesBooked]
        );
        return res.rows[0];
    },

    async getEventWithOrganizer(eventId) {
        const res = await pool.query('SELECT * FROM events WHERE id = $1', [eventId]);
        return res.rows[0];
    },

    async getBookedCustomerEmails(eventId) {
        const res = await pool.query(
            `SELECT DISTINCT u.email FROM users u 
       JOIN bookings b ON u.id = b.user_id 
       WHERE b.event_id = $1`,
            [eventId]
        );
        return res.rows.map(row => row.email);
    }
};