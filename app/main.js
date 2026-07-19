import express from 'express';
import { config } from './config.js';
import authRouter from './auth/routes.js';
import eventRouter from './events/routes.js';

const app = express();

//middleware
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/events', eventRouter);

app.get('/health', (req, res) => res.json({ status: "UP" }));

app.listen(config.port, () => {
    console.log(`System server active at http://localhost:${config.port}`);
});