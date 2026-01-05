const express = require('express');
const passport = require('passport');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const router = express.Router();

// Start Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Callback
router.get('/google/callback', passport.authenticate('google', {
  failureRedirect: '/auth/failure',
  session: true
}), (req, res) => {
  res.redirect('http://localhost:5173/dashboard'); // Redirect to frontend dashboard after login
});

// Failure
router.get('/failure', (req, res) => {
  res.status(401).send('Login failed: Only VIT students allowed');
});

// Logout
router.get('/logout', (req, res) => {
  req.logout(() => {
    res.redirect('/');
  });
});

// Get current user
router.get('/me', (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ user: req.user });
  } else {
    res.status(401).json({ user: null });
  }
});

// Manual signup
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (!email.endsWith('@vitstudent.ac.in')) return res.status(400).json({ error: 'Only VIT student emails allowed' });
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: 'User already exists' });
    const hash = await bcrypt.hash(password, 10);
    user = await User.create({ name, email, password: hash });
    req.login(user, err => {
      if (err) return res.status(500).json({ error: 'Login failed' });
      res.json({ user });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Manual login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'All fields required' });
  if (!email.endsWith('@vitstudent.ac.in')) return res.status(400).json({ error: 'Only VIT student emails allowed' });
  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(400).json({ error: 'User not found' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });
    req.login(user, err => {
      if (err) return res.status(500).json({ error: 'Login failed' });
      res.json({ user });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router; 