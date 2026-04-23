import { Router } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import account from '../data/account.js';
import { generateOTP } from '../helpers/otp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const router = Router();

// Serve OTP UI page
router.get('/payconnect-otp', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'otp.html'));
});

// Return OTP data for all accounts
router.get('/otp', (_req, res) => {
  const accounts = account.users.map(generateOTP);
  console.log('Generated OTP accounts:', accounts);
  res.json({ accounts });
});

export default router;
