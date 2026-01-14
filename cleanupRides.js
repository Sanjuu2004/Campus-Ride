const mongoose = require('mongoose');

// Update this connection string if your DB is not local or has a different name
mongoose.connect('mongodb://localhost:27017/yourdbname', { useNewUrlParser: true, useUnifiedTopology: true });

const Ride = require('./backend/models/Ride');

async function main() {
  await Ride.deleteMany({});
  console.log('All rides deleted!');
  mongoose.disconnect();
}

main(); 