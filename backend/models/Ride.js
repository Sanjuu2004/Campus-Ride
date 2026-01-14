const mongoose = require('mongoose');

const RideSchema = new mongoose.Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  seats: { type: Number, required: true },
  offeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bookedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Ride', RideSchema); 