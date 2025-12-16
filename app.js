require('dotenv').config();
const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');

const app = express();

app.use(passport.initialize());

// Passport ko Google OAuth 2.0 ke saath configure kar rahe hain
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback',
}, (accessToken, refreshToken, profile, done) => {
  // Yahan normally database me user ko find ya create kiya jata hai
  // Abhi example ke liye directly Google ka profile hi return kar rahe hain
  return done(null, profile);
}));

// Ye route Google login process start karta hai
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google login ke baad user is callback route par redirect hota hai
app.get('/auth/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    // Auth successful hone ke baad user ke liye JWT token generate kar rahe hain
    const token = jwt.sign(
      { id: req.user.id, displayName: req.user.displayName },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Generated token client ko response me bhej rahe hain
    res.json({ token });
  }
);

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
