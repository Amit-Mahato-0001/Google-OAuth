# Google OAuth Login with JWT (Node.js)

## Prerequisites

Before we begin, ensure you have the following:

- Node.js installed on your machine
- A Google account to create OAuth credentials
- Basic knowledge of JavaScript and Node.js

---

## Step 1: Set Up Google OAuth Credentials

To authenticate users via Google, you need to set up OAuth 2.0 credentials in the Google Cloud Console.

### Access the Google Cloud Console

- Navigate to the Google Cloud Console
- Sign in with your Google account

### Create a New Project

- Click on the project dropdown at the top of the page
- Select **New Project**
- Provide a name for your project and click **Create**

### Enable the OAuth Consent Screen

- In the navigation menu, go to **APIs & Services > OAuth consent screen**
- Choose **External** for user type and click **Create**
- Fill in the required details:
  - App name: Your application's name
  - User support email: Your email address
  - Developer contact information: Your email address
- Click **Save and Continue**

### Create OAuth 2.0 Credentials

- Navigate to **APIs & Services > Credentials**
- Click on **Create Credentials** and select **OAuth client ID**
- Choose **Web application** as the application type
- Set the **Authorized redirect URI** to:

  http://localhost:3000/auth/google/callback

- Click **Create**
- Note down the **Client ID** and **Client Secret**

---

## Step 2: Initialize the Node.js Project

### Create a New Directory for Your Project

Open your terminal or command prompt and run:

    mkdir google-auth-jwt
    cd google-auth-jwt

### Initialize the Project

Initialize a new Node.js project:

    npm init -y

This will create a `package.json` file with default settings.

### Install Required Dependencies

Install the necessary packages:

    npm install express passport passport-google-oauth20 jsonwebtoken dotenv

Package details:
- express: Web framework for Node.js
- passport: Authentication middleware
- passport-google-oauth20: Google OAuth 2.0 strategy for Passport
- jsonwebtoken: Library to work with JSON Web Tokens
- dotenv: Loads environment variables from a `.env` file

---

## Step 3: Configure Environment Variables

### Create a `.env` File

In the root of your project directory, create a file named `.env`.

### Add Environment Variables

    GOOGLE_CLIENT_ID=your-google-client-id
    GOOGLE_CLIENT_SECRET=your-google-client-secret
    JWT_SECRET=your-jwt-secret

Explanation:
- GOOGLE_CLIENT_ID: Your Google OAuth Client ID
- GOOGLE_CLIENT_SECRET: Your Google OAuth Client Secret
- JWT_SECRET: A secret key for signing JWTs

---

## Step 4: Set Up the Express Application

### Create the `app.js` File

In your project directory, create a file named `app.js`.

### Add the Following Code

    require('dotenv').config();
    const express = require('express');
    const passport = require('passport');
    const jwt = require('jsonwebtoken');
    const { Strategy: GoogleStrategy } = require('passport-google-oauth20');

    const app = express();

    app.use(passport.initialize());

    // Configure Passport to use Google OAuth 2.0 strategy
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: '/auth/google/callback',
    }, (accessToken, refreshToken, profile, done) => {
      // Here, you would typically find or create a user in your database
      // For this example, we'll just return the profile
      return done(null, profile);
    }));

    // Route to initiate Google OAuth flow
    app.get('/auth/google',
      passport.authenticate('google', { scope: ['profile', 'email'] })
    );

    // Callback route that Google will redirect to after authentication
    app.get('/auth/google/callback',
      passport.authenticate('google', { session: false }),
      (req, res) => {
        // Generate a JWT for the authenticated user
        const token = jwt.sign(
          { id: req.user.id, displayName: req.user.displayName },
          process.env.JWT_SECRET,
          { expiresIn: '1h' }
        );

        // Send the token to the client
        res.json({ token });
      }
    );

    app.listen(3000, () => {
      console.log('Server running on http://localhost:3000');
    });

---

## Run the Application

Start the server:

    node app.js

Open your browser and visit:

    http://localhost:3000/auth/google

After successful login, a JWT token will be returned in the response.
