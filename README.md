<div align="center">

# ☠️ The Last Drop

**An Arcane / Jinx-inspired interactive café web experience — paired with a Node.js & Express backend for SMS, OAuth integrations, and Gemini AI.**

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Twilio](https://img.shields.io/badge/Twilio-SMS-F22F46?style=flat-square&logo=twilio&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![HTML/CSS/JS](https://img.shields.io/badge/Frontend-HTML_%2F_CSS_%2F_JS-E34F26?style=flat-square)

</div>

Originally evolved from an animated authentication interface (`Memucan-ctrl/Loginpage`), **The Last Drop** combines high-energy Arcane-themed visuals, custom menu artwork, and interactive animations with an **OmniReach** Express backend supporting Twilio SMS, social OAuth hooks (Instagram, Twitter/X, Spotify), and Gemini AI.

---

## 📁 Structure

```text
muuo/
├── index.html          # Main experience & splash screen
├── styles.css          # Theme, typography & CSS animations
├── index.js            # Interactive state, animations & UI logic
├── server.js           # Express API (Twilio SMS, OAuth callbacks, Gemini AI)
├── package.json        # Backend dependencies (omnireach-backend)
└── images/             # Custom café & Arcane-inspired artwork
```

## 🚀 Getting Started

```bash
# Install backend dependencies
npm install

# Configure environment variables (optional — features activate when keys exist)
# Create a .env file with TWILIO_*, IG_*, TWITTER_*, SPOTIFY_*, GEMINI_API_KEY

# Run the backend server
npm start
```

> `.env` and `node_modules/` are ignored via `.gitignore`. All API integrations gracefully skip when environment variables are not configured.
