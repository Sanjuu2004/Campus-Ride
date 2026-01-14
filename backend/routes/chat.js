const express = require('express');
const Chat = require('../models/Chat');
const { ensureAuth } = require('../utils/auth');
const router = express.Router();

// Get chat history for a ride
router.get('/:rideId', ensureAuth, async (req, res) => {
  try {
    const messages = await Chat.find({ rideId: req.params.rideId })
      .populate('sender', 'name email')
      .sort({ timestamp: 1 });
    res.json(messages);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router; 