import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import namespacesRouter from './routes/namespaces.js';
import podsRouter from './routes/pods.js';
import logsRouter from './routes/logs.js';
import commsRouter from './routes/comms.js';
import otpRouter from './routes/otp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/namespaces', namespacesRouter);
app.use('/pods', podsRouter);
app.use('/logs', logsRouter);
app.use('/comms', commsRouter);
app.use('/', otpRouter);

export default app;
