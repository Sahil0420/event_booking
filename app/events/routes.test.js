import test from 'node:test';
import assert from 'node:assert';
import { pool } from '../database.js';

const BASE_URL = 'http://localhost:8000/api';

test('Event Booking System - Automated Integration Flow', async (t) => {

    // Clean up and seed a clean state for testing
    await pool.query('DELETE FROM bookings');
    await pool.query('DELETE FROM events');
    await pool.query('DELETE FROM users');

    let organizerId;
    let customerId;
    let eventId;

    await t.test('1. Should register an Organizer account successfully', async () => {
        const res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'org_test@automation.com',
                password: 'password123',
                role: 'organizer'
            })
        });

        const data = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(data.user.role, 'organizer');
        organizerId = data.user.id;
    });

    await t.test('2. Should register a Customer account successfully', async () => {
        const res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'cust_test@automation.com',
                password: 'password123',
                role: 'customer'
            })
        });

        const data = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(data.user.role, 'customer');
        customerId = data.user.id;
    });

    await t.test('3. Should block customer from creating an event (RBAC Validation)', async () => {
        const res = await fetch(`${BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': String(customerId),
                'x-user-role': 'customer'
            },
            body: JSON.stringify({
                title: 'Illegal Event',
                total_tables: 10
            })
        });
        assert.strictEqual(res.status, 403);
    });

    await t.test('4. Should allow Organizer to create an event', async () => {
        const res = await fetch(`${BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': String(organizerId),
                'x-user-role': 'organizer'
            },
            body: JSON.stringify({
                title: 'Automated Expo 2026',
                description: 'Testing background processes',
                total_tables: 20
            })
        });

        const data = await res.json();
        assert.strictEqual(res.status, 201);
        assert.ok(data.id);
        eventId = data.id;
    });

    await t.test('5. Should allow Customer to book tables (Triggers Email Task Log)', async () => {
        const res = await fetch(`${BASE_URL}/events/book`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': String(customerId),
                'x-user-role': 'customer'
            },
            body: JSON.stringify({
                event_id: eventId,
                tables_booked: 3
            })
        });

        const data = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(data.message, 'Booking confirmed');
    });

    await t.test('6. Should allow Organizer to update event (Triggers Broadcast Update Task Log)', async () => {
        const res = await fetch(`${BASE_URL}/events/${eventId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': String(organizerId),
                'x-user-role': 'organizer'
            },
            body: JSON.stringify({
                title: 'Automated Expo 2026 - Venue Change',
                description: 'Updated via script',
                total_tables: 25
            })
        });

        assert.strictEqual(res.status, 200);
    });
});