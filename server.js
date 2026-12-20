require('dotenv').config();
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');
const axios = require('axios');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Twilio Client (only if keys exist)
let twilioClient;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID !== 'your_account_sid_here') {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// ---------------------------------------------------------
// SMS Endpoint
// ---------------------------------------------------------
app.post('/api/sms', async (req, res) => {
    const { to, message } = req.body;
    
    if (!to || !message) {
        return res.status(400).json({ error: 'Missing phone number or message' });
    }

    if (!twilioClient) {
        console.warn(`[Mock SMS] To: ${to} | Message: ${message}`);
        return res.status(200).json({ 
            success: true, 
            warning: "Twilio credentials missing. SMS simulated in console."
        });
    }

    try {
        const response = await twilioClient.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: to
        });
        console.log(`[Real SMS] Sent to ${to}. SID: ${response.sid}`);
        return res.status(200).json({ success: true, sid: response.sid });
    } catch (error) {
        console.error('[SMS Error]', error);
        return res.status(500).json({ error: error.message });
    }
});

// ---------------------------------------------------------
// Real OAuth Social Media Integration Endpoints
// ---------------------------------------------------------

// 1. Redirect to Social Media Authorization Page
app.get('/api/social/:platform/auth', (req, res) => {
    const platform = req.params.platform.toLowerCase();
    
    if (platform === 'instagram') {
        if (!process.env.IG_CLIENT_ID || process.env.IG_CLIENT_ID.includes('your_')) {
            return res.send("Error: Instagram Client ID is missing in .env");
        }
        const igAuthUrl = `https://api.instagram.com/oauth/authorize?client_id=${process.env.IG_CLIENT_ID}&redirect_uri=${process.env.IG_REDIRECT_URI}&scope=user_profile,user_media&response_type=code`;
        return res.redirect(igAuthUrl);
    } 
    
    if (platform === 'twitter') {
        if (!process.env.TWITTER_CLIENT_ID || process.env.TWITTER_CLIENT_ID.includes('your_')) {
            return res.send("Error: Twitter Client ID is missing in .env");
        }
        // Simplified OAuth2 authorization URL for Twitter
        const twAuthUrl = `https://twitter.com/i/oauth2/authorize?response_type=code&client_id=${process.env.TWITTER_CLIENT_ID}&redirect_uri=${process.env.TWITTER_REDIRECT_URI}&scope=tweet.read%20users.read&state=state&code_challenge=challenge&code_challenge_method=plain`;
        return res.redirect(twAuthUrl);
    }

    if (platform === 'spotify') {
        if (!process.env.SPOTIFY_CLIENT_ID || process.env.SPOTIFY_CLIENT_ID.includes('your_')) {
            return res.send("Error: Spotify Client ID is missing in .env");
        }
        const spotifyAuthUrl = `https://accounts.spotify.com/authorize?response_type=code&client_id=${process.env.SPOTIFY_CLIENT_ID}&redirect_uri=${process.env.SPOTIFY_REDIRECT_URI}&scope=user-read-private%20user-read-email`;
        return res.redirect(spotifyAuthUrl);
    }

    return res.status(404).send("Platform not supported.");
});

// 2. Callback routes to exchange code for an Access Token
app.get('/api/social/instagram/callback', async (req, res) => {
    const { code, error } = req.query;
    
    if (error || !code) {
        return res.status(400).send("Authorization failed or denied by user.");
    }

    try {
        // Exchange code for short-lived token
        const tokenResponse = await axios.post('https://api.instagram.com/oauth/access_token', new URLSearchParams({
            client_id: process.env.IG_CLIENT_ID,
            client_secret: process.env.IG_CLIENT_SECRET,
            grant_type: 'authorization_code',
            redirect_uri: process.env.IG_REDIRECT_URI,
            code: code
        }).toString(), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        const accessToken = tokenResponse.data.access_token;
        const userId = tokenResponse.data.user_id;

        // Fetch user profile from Graph API
        const profileResponse = await axios.get(`https://graph.instagram.com/${userId}?fields=id,username&access_token=${accessToken}`);
        const username = profileResponse.data.username;

        // Redirect back to frontend with success
        res.redirect(`http://localhost:8080/?social=success&platform=instagram&user=${username}`);
    } catch (err) {
        console.error('[IG OAuth Error]', err.response ? err.response.data : err.message);
        res.status(500).send("Failed to exchange code for access token.");
    }
});

app.get('/api/social/twitter/callback', async (req, res) => {
    // Simplified callback logic for Twitter
    const { code } = req.query;
    if (!code) return res.status(400).send("No code provided.");
    
    // Typically, you would exchange this code for a Bearer token via axios here.
    console.log("Received Twitter Auth Code:", code);
    res.redirect(`http://localhost:8080/?social=success&platform=twitter&user=twitter_user`);
});

app.get('/api/social/spotify/callback', async (req, res) => {
    const { code, error } = req.query;
    if (error || !code) return res.status(400).send("Authorization failed or denied by user.");

    try {
        const tokenResponse = await axios.post('https://accounts.spotify.com/api/token', new URLSearchParams({
            grant_type: 'authorization_code',
            code: code,
            redirect_uri: process.env.SPOTIFY_REDIRECT_URI,
            client_id: process.env.SPOTIFY_CLIENT_ID,
            client_secret: process.env.SPOTIFY_CLIENT_SECRET
        }).toString(), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        const accessToken = tokenResponse.data.access_token;
        
        // Fetch Spotify profile
        const profileResponse = await axios.get('https://api.spotify.com/v1/me', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const username = profileResponse.data.display_name || profileResponse.data.id;

        res.redirect(`http://localhost:8080/?social=success&platform=spotify&user=${username}`);
    } catch (err) {
        console.error('[Spotify OAuth Error]', err.response ? err.response.data : err.message);
        res.status(500).send("Failed to exchange code for access token.");
    }
});

// ---------------------------------------------------------
// Gemini AI Endpoint
// ---------------------------------------------------------
let aiClient = null;
if (process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

app.post('/api/chat', async (req, res) => {
    const { message, knowledgeBase } = req.body;

    if (!aiClient) {
        return res.status(503).json({ error: "Gemini API key is missing on the server." });
    }

    if (!message) {
        return res.status(400).json({ error: "Message is required." });
    }

    try {
        const systemPrompt = `You are the digital AI Barista for 'Omnireach Cafe'. You are helpful, polite, and conversational. 
        Your goal is to answer customer questions and recommend items. 
        IMPORTANT CONTEXT: ${knowledgeBase || 'No special context provided today.'}`;

        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: message,
            config: {
                systemInstruction: systemPrompt,
                temperature: 0.7
            }
        });

        return res.status(200).json({ response: response.text });
    } catch (error) {
        console.error("[Gemini AI Error]", error);
        return res.status(500).json({ error: "Failed to generate AI response." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
    console.log(`Edit .env to add Twilio and OAuth keys for real capabilities.`);
});
