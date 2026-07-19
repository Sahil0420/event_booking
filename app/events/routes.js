import { Router } from 'express';
import { requireRole } from '../auth/dependencies.js';
import { eventService } from './services.js';
import { sendBookingEmail, notifyEventUpdates } from './tasks.js';
import { pool } from '../database.js';

const router = Router();

// 1. Customer/Public: Browse all events
router.get('/', async (req, res) => {
    try {
        const events = await eventService.getAllEvents();
        return res.json(events);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

// 2. Organizer: Provision a new event
router.post('/', requireRole('organizer'), async (req, res) => {
    const { title, description, total_tables } = req.body;
    try {
        const newEvent = await eventService.createEvent(title, description, total_tables, req.user.id);
        return res.status(201).json(newEvent);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

// 3. Organizer: Update event & fire non-blocking notifications
router.put('/:id', requireRole('organizer'), async (req, res) => {
    const eventId = req.params.id;
    const { title, description, total_tables } = req.body;
    try {
        const updatedEvent = await eventService.updateEvent(eventId, title, description, total_tables);
        if (!updatedEvent) return res.status(404).json({ error: "Event not found" });

        // Background Task 2: Fetch customer emails and alert them asynchronously
        eventService.getBookedCustomerEmails(eventId)
            .then(emails => notifyEventUpdates(emails, updatedEvent.title))
            .catch(err => console.error("Background notify failed:", err));

        return res.json({ message: "Event updated successfully", event: updatedEvent });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

// 4. Customer: Book tables & fire non-blocking email alert
router.post('/book', requireRole('customer'), async (req, res) => {
    const { event_id, tables_booked } = req.body;
    try {
        const event = await eventService.getEventWithOrganizer(event_id);
        if (!event) return res.status(404).json({ error: "Event target not found" });

        const booking = await eventService.createBooking(req.user.id, event_id, tables_booked);

        // Fetch account profile for background email string
        const userRes = await pool.query('SELECT email FROM users WHERE id = $1', [req.user.id]);
        const userEmail = userRes.rows[0].email;

        // Background Task 1: Fire and forget execution flow
        sendBookingEmail(userEmail, event.title, tables_booked)
            .catch(err => console.error("Background email task failed:", err));

        return res.status(201).json({ message: "Booking confirmed", booking });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

export default router;