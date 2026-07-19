import { Router } from 'express';
import { pool } from '../database.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ error: "Missing email, password, or role ('organizer'/'customer')" });
    }
    if (!pool) {
      console.error("Database connection pool is undefined!");
      return res.status(500).json({ error: "Database infrastructure uninitialized" });
    }
    const result = await pool.query(
      'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email, password, role]
    );
    return res.status(201).json({ message: "User registered successfully", user: result.rows[0] });
  } catch (error) {
    console.error("Crash inside /register route:", error);
    if (error.code === '23505') {
      return res.status(400).json({ error: "Email already registered" });
    }
    return res.status(500).json({ error: error.message });
  }
});

export default router;