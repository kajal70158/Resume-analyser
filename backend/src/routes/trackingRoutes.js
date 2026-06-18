import express from 'express';
import { sendVisitNotification } from '../services/emailService.js';

const router = express.Router();

router.post('/visit', async (req, res) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown Browser';
  const timestamp = new Date();

  // Run in background so it doesn't slow down the response to the user
  sendVisitNotification({ ip, userAgent, timestamp })
    .then(result => {
      console.log('✅ Visit tracking email action finished:', result);
    })
    .catch(err => {
      console.error('❌ Visit tracking notification error:', err);
    });

  // Return success immediately to client
  return res.status(200).json({ success: true, tracking: 'dispatched' });
});

export default router;
