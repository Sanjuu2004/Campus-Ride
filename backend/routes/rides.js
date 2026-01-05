const express = require('express');
const Ride = require('../models/Ride');
const { ensureAuth } = require('../utils/auth');
const router = express.Router();

// Offer a ride
router.post('/offer', ensureAuth, async (req, res) => {
  try {
    const { from, to, date, time, seats } = req.body;
    const ride = await Ride.create({
      from,
      to,
      date,
      time,
      seats,
      offeredBy: req.user._id,
      bookedBy: [],
    });
    res.status(201).json(ride);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Search for rides (matching from, to, date)
router.get('/search', ensureAuth, async (req, res) => {
  try {
    const { from, to, date } = req.query;
    const rides = await Ride.find({
      from,
      to,
      date: { $eq: new Date(date) },
      seats: { $gt: 0 },
    }).populate('offeredBy', 'name email');
    res.json(rides);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Book a ride
router.post('/book/:rideId', ensureAuth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride || ride.seats < 1) return res.status(404).json({ error: 'Ride not available' });
    if (ride.bookedBy.includes(req.user._id)) return res.status(400).json({ error: 'Already booked' });
    ride.bookedBy.push(req.user._id);
    ride.seats -= 1;
    await ride.save();
    res.json(ride);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// List rides offered by user
router.get('/offered', ensureAuth, async (req, res) => {
  try {
    const rides = await Ride.find({ offeredBy: req.user._id });
    res.json(rides);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// List rides booked by user
router.get('/booked', ensureAuth, async (req, res) => {
  try {
    const rides = await Ride.find({ bookedBy: req.user._id });
    res.json(rides);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Cancel (delete) an offered ride (only by offerer)
router.delete('/offered/:rideId', ensureAuth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (ride.offeredBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to cancel this ride' });
    }
    await ride.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Cancel (unbook) a booked ride (any user can unbook themselves)
router.post('/cancel-booking/:rideId', ensureAuth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    const idx = ride.bookedBy.findIndex(u => u.toString() === req.user._id.toString());
    if (idx === -1) return res.status(400).json({ error: 'You have not booked this ride' });
    ride.bookedBy.splice(idx, 1);
    ride.seats += 1;
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Always return JSON for errors
router.use((err, req, res, next) => {
  res.status(500).json({ error: err.message || 'Internal server error' });
});

module.exports = router; 