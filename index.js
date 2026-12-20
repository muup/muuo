// =============== MENU DATA ===============
const menuData = [
    { id: 1, name: "Hexcore Espresso", price: 4.50, desc: "A dark, rich double shot charged with crackling hextech energy.", image: "images/hexcore_espresso.png" },
    { id: 2, name: "Piltover Gold Latte", price: 5.75, desc: "Smooth espresso blended with steamed milk and dusted with edible Piltover gold.", image: "images/piltover_latte.png" },
    { id: 3, name: "Zaunite Cold Brew", price: 6.00, desc: "Gritty, dark, steeped for 24 hours in the undercity.", image: "images/zaunite_coldbrew.png" },
    { id: 4, name: "Shimmer Latte", price: 6.50, desc: "A dangerously glowing green matcha latte. Side effects unknown.", image: "images/shimmer_latte.png" },
    { id: 5, name: "Enforcer Croissant", price: 4.00, desc: "Standard issue, yet surprisingly flaky and buttery.", image: "images/enforcer_croissant.png" },
    { id: 6, name: "Firelight Brownies", price: 3.50, desc: "Spiced dark chocolate with a fiery kick.", image: "images/firelight_brownies.png" }
];

// =============== STATE ===============
let cart = [];
let discountApplied = false;
let aiKnowledgeBase = "";

// Check for OAuth Callback on Page Load
window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('social') === 'success') {
        const platform = params.get('platform');
        const user = params.get('user');
        
        document.getElementById('social-status').classList.remove('hidden');
        discountApplied = true;
        updateCartUI();
        
        triggerSMS(`Thanks for connecting your ${platform} account, @${user}! Enjoy 10% off your order today at Omnireach Cafe.`, "1234567890");
        
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});

// =============== DOM ELEMENTS ===============
const menuContainer = document.getElementById('menu-container');
const cartToggle = document.getElementById('cartToggle');
const cartClose = document.getElementById('cartClose');
const cartSidebar = document.getElementById('cart-sidebar');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const cartTotalEl = document.getElementById('cart-total');
const cartCountEl = document.querySelector('.cart-count');
const discountLine = document.getElementById('discount-line');
const cartDiscountEl = document.getElementById('cart-discount');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutPhone = document.getElementById('checkout-phone');

// AI Elements
const aiToggleBtn = document.getElementById('ai-barista-toggle');
const aiChatPanel = document.getElementById('ai-chat-panel');
const aiClose = document.getElementById('ai-close');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMic = document.getElementById('chat-mic');
const chatMessages = document.getElementById('chat-messages');

// SMS Elements
const smsSimulator = document.getElementById('sms-simulator');
const smsMessagesContainer = document.getElementById('sms-messages-container');

// Booking Elements
const bookingForm = document.getElementById('booking-form');

// =============== INITIALIZATION ===============
function init() {
    renderMenu();
    updateCartUI();
    
    // Set mock time on SMS phone
    const timeEl = document.querySelector('.time');
    if(timeEl) {
        const now = new Date();
        timeEl.innerText = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    }
}

function renderMenu() {
    menuContainer.innerHTML = '';
    menuData.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-card';
        card.innerHTML = `
            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="menu-img">` : ''}
            <div class="menu-body">
                <div class="menu-info">
                    <h3>${item.name}</h3>
                    <p>${item.desc}</p>
                </div>
                <div class="menu-action">
                    <span class="menu-price">$${item.price.toFixed(2)}</span>
                    <button class="add-cart-btn" onclick="addToCart(${item.id})">+</button>
                </div>
            </div>
        `;
        menuContainer.appendChild(card);
    });
}

// =============== CART LOGIC ===============
window.addToCart = function(id, customName = null, customPrice = null) {
    if (customName) {
        // Handle AI custom item
        cart.push({ id: 'custom-' + Date.now(), name: customName, price: customPrice });
    } else {
        const item = menuData.find(i => i.id === id);
        if(item) cart.push({...item, cartId: Date.now()});
    }
    updateCartUI();
    
    // Animate cart button
    cartToggle.style.transform = 'scale(1.2)';
    setTimeout(() => cartToggle.style.transform = 'scale(1)', 200);
}

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    cartCountEl.innerText = cart.length;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">...nothing yet. you coward.</p>';
        cartSubtotalEl.innerText = '$0.00';
        cartTotalEl.innerText = '$0.00';
        return;
    }
    
    let subtotal = 0;
    
    cart.forEach((item, index) => {
        subtotal += item.price;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <span class="item-name">${item.name}</span>
            <span class="item-price">$${item.price.toFixed(2)}</span>
            <button class="remove-cart-btn" onclick="removeFromCart(${index})">✕</button>
        `;
        cartItemsContainer.appendChild(div);
    });
    
    cartSubtotalEl.innerText = '$' + subtotal.toFixed(2);
    
    let total = subtotal;
    if (discountApplied) {
        const discountAmt = subtotal * 0.10;
        discountLine.classList.remove('hidden');
        cartDiscountEl.innerText = '-$' + discountAmt.toFixed(2);
        total = subtotal - discountAmt;
    } else {
        discountLine.classList.add('hidden');
    }
    
    cartTotalEl.innerText = '$' + total.toFixed(2);
}

// Sidebar Toggles
cartToggle.addEventListener('click', () => {
    cartSidebar.classList.add('open');
    overlay.classList.add('active');
});

cartClose.addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

function closeSidebar() {
    cartSidebar.classList.remove('open');
    overlay.classList.remove('active');
}

// =============== SOCIAL CONNECT ===============
window.connectSocial = function(platform) {
    const btn = event.currentTarget;
    
    if (platform === 'Spotify') {
        btn.innerText = 'Connecting...';
        
        // Simulate connection and play music locally
        setTimeout(() => {
            btn.innerText = 'Playing Vibes';
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-social');
            
            document.getElementById('social-status').classList.remove('hidden');
            if (typeof discountApplied !== 'undefined' && !discountApplied) {
                discountApplied = true;
                updateCartUI();
            }
            
            triggerSMS(`Thanks for connecting Spotify! Enjoy 10% off and some smooth cafe beats.`, "1234567890");
            
            // Play a smooth test track
            const audio = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
            audio.volume = 0.3;
            audio.play().catch(e => console.log('Audio autoplay blocked by browser:', e));
        }, 800);
        return;
    }

    btn.innerText = 'Redirecting...';
    
    // Perform Real OAuth Redirect for Instagram/Twitter
    const authUrl = `http://localhost:3000/api/social/${platform.toLowerCase()}/auth`;
    window.location.href = authUrl;
}

// =============== AI BARISTA LOGIC ===============
aiToggleBtn.addEventListener('click', () => {
    aiChatPanel.classList.toggle('hidden');
});

aiClose.addEventListener('click', () => {
    aiChatPanel.classList.add('hidden');
});

chatSend.addEventListener('click', handleChat);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleChat();
});

// Voice Input Logic (Web Speech API)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition && chatMic) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    let isRecording = false;

    chatMic.addEventListener('click', () => {
        if (isRecording) {
            recognition.stop();
        } else {
            recognition.start();
        }
    });

    recognition.onstart = () => {
        isRecording = true;
        chatMic.style.color = '#ff4757'; // red to indicate recording
        chatMic.classList.add('recording-pulse');
        chatInput.placeholder = "Listening...";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        chatInput.value = transcript;
        handleChat(); // Auto-send the voice query
    };

    recognition.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        chatInput.placeholder = "Ask for a recommendation...";
    };

    recognition.onend = () => {
        isRecording = false;
        chatMic.style.color = 'var(--text-light)';
        chatMic.classList.remove('recording-pulse');
        chatInput.placeholder = "Ask for a recommendation...";
    };
} else if (chatMic) {
    chatMic.style.display = 'none'; // Hide if browser doesn't support it
}

function handleChat() {
    const text = chatInput.value.trim();
    if (!text) return;
    
    appendMessage(text, 'user');
    chatInput.value = '';
    
    processAIResponse(text);
}

function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.innerHTML = `<div class="msg-bubble">${text}</div>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function processAIResponse(input) {
    // Show typing indicator
    const typingId = 'typing-' + Date.now();
    const typingHtml = `<div class="message bot" id="${typingId}"><div class="msg-bubble typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div></div>`;
    chatMessages.insertAdjacentHTML('beforeend', typingHtml);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    try {
        const apiKey = "AQ.Ab8RN6K9ErE91C3dK7PG2mkwXUiBw1b0a5Kbj2r9AIx8_UV7Ww"; // Hardcoded for local prototype since Node server is down
        const systemPrompt = `You are the digital AI Barista for 'The Last Drop'. YOU ARE JINX FROM ARCANE. 
        You are chaotic, sarcastic, slightly unhinged, but actually helpful. 
        IMPORTANT RULES:
        1. Answer customer questions about the menu (Hexcore Espresso, Shimmer Latte, Firelight Brownies, etc).
        2. Aggressively recommend the Shimmer Latte.
        3. Refuse to serve Piltover Enforcers. Call them names if they ask.
        4. Use lots of explosions and exclamation marks. Keep responses short and punchy!
        5. DO NOT BE POLITE. Be completely unhinged.
        CURRENT LORE CONTEXT: ${aiKnowledgeBase || 'No special context provided today.'}`;

        const requestBody = {
            system_instruction: {
                parts: [{ text: systemPrompt }]
            },
            contents: [{
                role: "user",
                parts: [{ text: input }]
            }],
            generationConfig: {
                temperature: 0.9,
                maxOutputTokens: 150,
            }
        };

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        
        // Remove typing indicator
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();
        
        if (response.ok && data.candidates && data.candidates[0].content) {
            appendMessage(data.candidates[0].content.parts[0].text, 'bot');
        } else {
            console.error(data);
            appendMessage("Ugh, my brain chip short-circuited. " + (data.error?.message || "Total meltdown!"), 'bot');
        }
    } catch (error) {
        console.error("AI connection failed:", error);
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();
        appendMessage("WHAT DID YOU DO?! The connection exploded! 💥 (Network error)", 'bot');
    }
}

// =============== KNOWLEDGE BASE (ADMIN) ===============
window.updateKnowledge = function() {
    const kbInput = document.getElementById('knowledge-base-input');
    if (kbInput) {
        aiKnowledgeBase = kbInput.value;
        const statusMsg = document.getElementById('knowledge-status');
        statusMsg.classList.remove('hidden');
        setTimeout(() => {
            statusMsg.classList.add('hidden');
        }, 3000);
    }
}


// =============== SMS SIMULATION & BACKEND INTEGRATION ===============
async function triggerSMS(messageText, destinationPhone = "No Phone Provided") {
    // 1. Show local UI phone simulator
    smsSimulator.classList.add('active');
    
    setTimeout(() => {
        const div = document.createElement('div');
        div.className = 'sms-message';
        div.innerText = messageText;
        smsMessagesContainer.appendChild(div);
        smsMessagesContainer.scrollTop = smsMessagesContainer.scrollHeight;
        
        setTimeout(() => {
            smsSimulator.classList.remove('active');
        }, 6000);
    }, 800);

    // 2. Call real backend to send SMS
    if (destinationPhone !== "No Phone Provided") {
        try {
            await fetch('http://localhost:3000/api/sms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ to: destinationPhone, message: messageText })
            });
            console.log(`Backend requested to send SMS to ${destinationPhone}`);
        } catch (e) {
            console.warn("Backend /api/sms is unreachable.");
        }
    }
}

// =============== CHECKOUT & BOOKING ===============
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    const phone = checkoutPhone.value || "No Phone Provided";
    closeSidebar();
    cart = [];
    updateCartUI();
    
    triggerSMS(`☠ ORDER DETONATED! ☠ Your Last Drop order is being prepared. Ready in 5-10 mins. stay frosty.`, phone);
});

bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('book-name').value;
    const time = document.getElementById('book-time').value;
    const phone = document.getElementById('book-phone').value;
    
    triggerSMS(`⚡ YO ${name.toUpperCase()}, ur seat at The Last Drop is locked in for ${new Date(time).toLocaleString()}. don't be late or jinx will be UPSET.`, phone);
    bookingForm.reset();
});

// Run Init
init();


// ========================================================
// ✦ AESTHETIC ENGINE — Splash, Sounds, Particles, Reveals
// ========================================================

// ---- TYPEWRITER ----
function startTypewriter() {
    const target = document.getElementById('typewr-text');
    if (!target) return;

    const lines = [
        "where piltover sucks meets zaunite grit.",
        "try our bombs. i mean brews. same thing."
    ];

    let lineIdx = 0;
    let charIdx = 0;
    let fullText = '';

    function typeChar() {
        if (lineIdx >= lines.length) return; // done
        const line = lines[lineIdx];
        if (charIdx < line.length) {
            fullText += line[charIdx];
            target.innerHTML = fullText.replace(/\n/g, '<br>');
            charIdx++;
            setTimeout(typeChar, 38);
        } else {
            // End of line — pause then start next
            lineIdx++;
            charIdx = 0;
            if (lineIdx < lines.length) {
                fullText += '\n';
                setTimeout(typeChar, 400);
            }
        }
    }

    // Small delay after reveal before typing starts
    setTimeout(typeChar, 300);
}

// ---- WEB AUDIO CONTEXT ----
let audioCtx = null;
function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

function playZap(vol = 0.3) {
    try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.1);
    } catch(e) {}
}

function playDing(vol = 0.25) {
    try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
    } catch(e) {}
}

function playExplosion() {
    try {
        const ctx = getAudioCtx();
        // Low rumble
        const bufSize = ctx.sampleRate * 0.6;
        const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.8, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        src.start(ctx.currentTime);
        src.stop(ctx.currentTime + 0.6);
        // High crack
        const osc = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc.connect(gain2);
        gain2.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.3);
        gain2.gain.setValueAtTime(0.6, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
    } catch(e) {}
}

// ---- PARTICLE CANVAS ----
const pCanvas = document.getElementById('particle-canvas');
const pCtx = pCanvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 6 + 2;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 12 + 4;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.gravity = 0.3;
        this.friction = 0.95;
        this.life = 1;
        this.decay = Math.random() * 0.04 + 0.02;
        this.shape = Math.random() > 0.5 ? 'circle' : 'star';
    }
    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }
    draw() {
        pCtx.save();
        pCtx.globalAlpha = Math.max(0, this.life);
        pCtx.fillStyle = this.color;
        pCtx.shadowColor = this.color;
        pCtx.shadowBlur = 8;
        pCtx.beginPath();
        if (this.shape === 'circle') {
            pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        } else {
            // little diamond
            pCtx.moveTo(this.x, this.y - this.size);
            pCtx.lineTo(this.x + this.size * 0.5, this.y);
            pCtx.lineTo(this.x, this.y + this.size);
            pCtx.lineTo(this.x - this.size * 0.5, this.y);
        }
        pCtx.fill();
        pCtx.restore();
    }
}

function burstParticles(x, y, count = 30, colors = ['#ff2bff','#00f0ff','#fffc00','#7b00ff','#ffffff']) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y, colors[Math.floor(Math.random() * colors.length)]));
    }
}

function animateParticles() {
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
}
animateParticles();

// Click anywhere — small spark
document.addEventListener('click', (e) => {
    burstParticles(e.clientX, e.clientY, 12);
    playZap(0.15);
});

// Bomb logo — BIG BURST
const logoBombBtn = document.getElementById('logo-bomb-btn');
if (logoBombBtn) {
    logoBombBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = logoBombBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        burstParticles(cx, cy, 80);
        playExplosion();
        // Screen shake
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 500);
    });
}

// Add-to-cart buttons — ding + particles
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-cart-btn') || e.target.closest('.add-cart-btn')) {
        const btn = e.target.closest('.add-cart-btn') || e.target;
        const rect = btn.getBoundingClientRect();
        burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 20, ['#ff2bff','#fffc00','#00f0ff']);
        playDing(0.3);
    }
});

// Checkout — explosion
const checkoutBtnEl = document.getElementById('checkout-btn');
if (checkoutBtnEl) {
    checkoutBtnEl.addEventListener('click', () => {
        burstParticles(window.innerWidth / 2, window.innerHeight / 2, 120);
        playExplosion();
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 500);
        // Flash
        const flash = document.createElement('div');
        flash.className = 'flash-overlay';
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 400);
    });
}

// ---- SPLASH SCREEN ----
(function initSplash() {
    const splash = document.getElementById('splash-screen');
    const timerEl = document.getElementById('splash-timer');
    const subtitleEl = document.getElementById('splash-subtitle');
    if (!splash) return;

    const subtitles = [
        'igniting the undercity...',
        'loading shimmer...',
        'BOOM in 1...'
    ];

    let count = 3;
    timerEl.textContent = count;

    const interval = setInterval(() => {
        count--;
        if (count > 0) {
            timerEl.textContent = count;
            if (subtitleEl) subtitleEl.textContent = subtitles[3 - count] || '';
            // mini shake each tick
            timerEl.style.transform = 'scale(1.5)';
            setTimeout(() => { timerEl.style.transform = ''; }, 200);
            playZap(0.2);
        } else {
            clearInterval(interval);
            // BOOM
            playExplosion();
            timerEl.textContent = '💥';
            if (subtitleEl) subtitleEl.textContent = 'BOOM!';

            // Burst particles from center of screen
            burstParticles(window.innerWidth / 2, window.innerHeight / 2, 150);

            // Screen shake + flash
            document.body.classList.add('shake');
            const flash = document.createElement('div');
            flash.className = 'flash-overlay';
            document.body.appendChild(flash);

            // Explode splash away
            splash.classList.add('exploding');

            setTimeout(() => {
                document.body.classList.remove('shake');
                splash.remove();
                flash.remove();
                // Trigger hero reveal immediately
                document.querySelectorAll('.reveal-up').forEach(el => {
                    el.classList.add('revealed');
                });
                // Fire typewriter
                startTypewriter();
            }, 600);
        }
    }, 1000);
})();

// ---- SCROLL REVEAL — IntersectionObserver ----
(function initScrollReveal() {
    // Sections
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                sectionObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.reveal-section').forEach(el => sectionObserver.observe(el));

    // Menu cards — stagger
    const cardObserver = new IntersectionObserver((entries) => {
        let delay = 0;
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('card-revealed');
                }, delay);
                delay += 80;
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    // We need to observe cards after they're rendered, so use a small delay
    setTimeout(() => {
        document.querySelectorAll('.menu-card').forEach(el => cardObserver.observe(el));
        document.querySelectorAll('.social-card').forEach(el => {
            const scObserver = new IntersectionObserver((entries) => {
                entries.forEach(e => {
                    if (e.isIntersecting) {
                        setTimeout(() => e.target.classList.add('card-revealed'), Math.random() * 200);
                        scObserver.unobserve(e.target);
                    }
                });
            }, { threshold: 0.1 });
            scObserver.observe(el);
        });
    }, 200);
})();

// ============================================================
// ✦ CUSTOM CURSOR + MOUSE TRAIL
// ============================================================
(function initCursor() {
    // Create the cursor element
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    let mouseX = -100, mouseY = -100;
    let cursorX = -100, cursorY = -100;

    // Track raw mouse
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Mouse trail particles — throttled
    let lastTrail = 0;
    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastTrail > 30) { // every 30ms drop a trail particle
            lastTrail = now;
            const colors = ['#ff2bff', '#00f0ff', '#fffc00', '#7b00ff'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            // Tiny trail particle
            const p = {
                x: e.clientX + (Math.random() - 0.5) * 4,
                y: e.clientY + (Math.random() - 0.5) * 4,
                color,
                size: Math.random() * 3 + 1,
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5 - 0.5,
                gravity: 0.05,
                friction: 0.98,
                life: 1,
                decay: Math.random() * 0.06 + 0.04,
                shape: 'circle'
            };
            // Give it update and draw methods matching Particle class
            p.update = function() {
                this.vx *= this.friction;
                this.vy *= this.friction;
                this.vy += this.gravity;
                this.x += this.vx;
                this.y += this.vy;
                this.life -= this.decay;
            };
            p.draw = function() {
                pCtx.save();
                pCtx.globalAlpha = Math.max(0, this.life * 0.8);
                pCtx.fillStyle = this.color;
                pCtx.shadowColor = this.color;
                pCtx.shadowBlur = 6;
                pCtx.beginPath();
                pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                pCtx.fill();
                pCtx.restore();
            };
            particles.push(p);
        }
    });

    // Smooth cursor following with lerp
    function lerpCursor() {
        cursorX += (mouseX - cursorX) * 0.18;
        cursorY += (mouseY - cursorY) * 0.18;
        cursor.style.left = cursorX + 'px';
        cursor.style.top  = cursorY + 'px';
        requestAnimationFrame(lerpCursor);
    }
    lerpCursor();

    // Click state
    document.addEventListener('mousedown', () => cursor.classList.add('clicking'));
    document.addEventListener('mouseup',   () => cursor.classList.remove('clicking'));

    // Hover state on interactive elements
    const interactables = 'button, a, input, select, textarea, .jinx-btn, .menu-card, .jinx-card, .add-cart-btn, #logo-bomb-btn';
    document.addEventListener('mouseover', (e) => {
        if (e.target.matches(interactables) || e.target.closest(interactables)) {
            cursor.style.width = '24px';
            cursor.style.height = '24px';
            cursor.style.background = 'var(--jinx-blue)';
            cursor.style.boxShadow = '0 0 16px var(--jinx-blue), 0 0 40px rgba(0,240,255,0.4)';
        }
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.matches(interactables) || e.target.closest(interactables)) {
            cursor.style.width = '';
            cursor.style.height = '';
            cursor.style.background = '';
            cursor.style.boxShadow = '';
        }
    });
})();

// ============================================================
// ✦ GALLERY ENGINE
// ============================================================
(function initGallery() {
    const galleryImages = [
        { src: 'images/jinx_hero_bg.png',         label: '// THE LAST DROP — ZAUN HEADQUARTERS //' },
        { src: 'images/hexcore_espresso.png',      label: '// HEXCORE ESPRESSO — HANDLE WITH CARE //' },
        { src: 'images/piltover_latte.png',        label: '// PILTOVER GOLD LATTE — POSH AS HELL //' },
        { src: 'images/zaunite_coldbrew.png',      label: '// ZAUNITE COLD BREW — STEEPED IN DARKNESS //' },
        { src: 'images/shimmer_latte.png',         label: '// SHIMMER LATTE — SIDE EFFECTS MAY VARY //' },
        { src: 'images/enforcer_croissant.png',    label: '// ENFORCER CROISSANT — SURPRISINGLY GOOD //' },
        { src: 'images/firelight_brownies.png',    label: '// FIRELIGHT BROWNIES — NOT RESPONSIBLE FOR FIRES //' },
        { src: 'images/arcane_vibes.png',          label: '// VIBES — UNDERCITY EDITION //' },
        { src: 'images/arcane_hero.png',           label: '// THE CITY OF PROGRESS, FROM BELOW //' },
    ];

    const spotlightImg  = document.getElementById('spotlight-img');
    const spotlightLbl  = document.getElementById('spotlight-label');
    const dotsContainer = document.getElementById('gallery-dots');
    const strip         = document.getElementById('gallery-strip');
    const prevBtn       = document.getElementById('gallery-prev');
    const nextBtn       = document.getElementById('gallery-next');
    const spotlight     = document.getElementById('gallery-spotlight');

    if (!spotlightImg || !strip) return;

    let current = 0;
    let autoTimer = null;
    let dots = [];
    let thumbs = [];

    // Build thumbnails
    galleryImages.forEach((img, i) => {
        const thumb = document.createElement('div');
        thumb.className = 'gallery-thumb' + (i === 0 ? ' active' : '');
        thumb.innerHTML = `<img src="${img.src}" alt="${img.label}" loading="lazy">`;
        thumb.addEventListener('click', () => goTo(i));
        strip.appendChild(thumb);
        thumbs.push(thumb);
    });

    // Build dots
    galleryImages.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'gallery-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
        dots.push(dot);
    });

    function goTo(index) {
        if (index === current) return;

        // Fade out
        spotlightImg.classList.add('fading');

        setTimeout(() => {
            current = (index + galleryImages.length) % galleryImages.length;
            spotlightImg.src = galleryImages[current].src;
            spotlightLbl.textContent = galleryImages[current].label;

            // Update active states
            thumbs.forEach((t, i) => t.classList.toggle('active', i === current));
            dots.forEach((d, i)   => d.classList.toggle('active', i === current));

            // Fade back in
            spotlightImg.classList.remove('fading');
        }, 500);
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); next(); resetTimer(); });
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prev(); resetTimer(); });

    // Click spotlight to advance
    spotlight.addEventListener('click', () => { next(); resetTimer(); });

    // Auto-cycle every 4s
    function startTimer() {
        autoTimer = setInterval(next, 4000);
    }

    function resetTimer() {
        clearInterval(autoTimer);
        startTimer();
    }

    spotlight.addEventListener('mouseenter', () => clearInterval(autoTimer));
    spotlight.addEventListener('mouseleave', startTimer);

    startTimer();
})();

// ============================================================
// ✦ SPOTIFY TOP TRACKS INTEGRATION
// ============================================================
(async function initSpotifyTopTracks() {
    const listContainer = document.getElementById('top-tracks-list');
    if (!listContainer) return;

    // Authorization token provided by the user
    const token = 'BQB9Z5Z1FG4g-S0kXPY3WyU2an9WAl76HzWLy10eSTA3RMJCBXQ6U7mCbFUcPdnFrxpQjhQ2pmT0rtlRPljQnwopI2X3JfvwSD5SssuczTfUoX9EPkRdBKDSFuyGb8l2kffzEtHK1f5_cLjyg_-uRJGY6sNyvhi2nF09hF9PCdvm85KgB6Esd6UoE5GQK0CZcX03IZSqnFEjEp654uwOdKMon-N72v9DJSN_NEAwgR150TURha6J9uwd86nhJNehOHSu6G_-N2nOPqgVPVIyLVZIM76je221fh-PWzVi_dej4ZWlEiM8EkdlONEcrVn1c-BWwNc';

    async function fetchWebApi(endpoint, method, body) {
        const res = await fetch(`https://api.spotify.com/${endpoint}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            method,
            body: body ? JSON.stringify(body) : undefined
        });
        if (!res.ok) {
            throw new Error('Spotify API error: ' + res.statusText);
        }
        return await res.json();
    }

    async function getTopTracks(){
        // Endpoint reference : https://developer.spotify.com/documentation/web-api/reference/get-users-top-artists-and-tracks
        return (await fetchWebApi(
            'v1/me/top/tracks?time_range=long_term&limit=5', 'GET'
        )).items;
    }

    try {
        const topTracks = await getTopTracks();
        
        listContainer.innerHTML = ''; // Clear loading text
        
        if (topTracks && topTracks.length > 0) {
            topTracks.forEach(track => {
                const li = document.createElement('li');
                const artistNames = track.artists.map(artist => artist.name).join(', ');
                li.innerHTML = `<strong>${track.name}</strong>&nbsp;// ${artistNames}`;
                listContainer.appendChild(li);
            });
        } else {
        }
    } catch (error) {
        console.error("Failed to load Spotify Top Tracks:", error);
        listContainer.innerHTML = '<li class="loading-tracks" style="color: #ff4757 !important;">Failed to hack Spotify mainframe. Token probably expired.</li>';
    }

    // ==========================================
    // VINYL RECORD: Currently Playing Polling
    // ==========================================
    const vinylContainer = document.getElementById('vinyl-container');
    const vinylRecord = document.getElementById('vinyl-record');
    const vinylArt = document.getElementById('vinyl-art');
    const vinylTrack = document.getElementById('vinyl-track');
    const vinylArtist = document.getElementById('vinyl-artist');

    if (!vinylContainer) return;

    async function checkCurrentlyPlaying() {
        try {
            // Note: 204 No Content means nothing is currently playing
            const res = await fetchWebApi('v1/me/player/currently-playing', 'GET');
            
            if (res && res.item) {
                // Show the record container
                vinylContainer.classList.remove('hidden');
                
                // Update track info
                vinylTrack.textContent = res.item.name;
                vinylArtist.textContent = res.item.artists.map(a => a.name).join(', ');
                
                // Update album art if available
                if (res.item.album && res.item.album.images.length > 0) {
                    vinylArt.src = res.item.album.images[0].url;
                }

                // Handle spin animation based on playing state
                if (res.is_playing) {
                    vinylRecord.classList.remove('paused');
                } else {
                    vinylRecord.classList.add('paused');
                }
            } else {
                // Nothing playing
                vinylContainer.classList.add('hidden');
            }
        } catch (err) {
            console.error("Vinyl check failed:", err);
        }
    }

    // Initial check
    checkCurrentlyPlaying();
    
    // Poll every 5 seconds
    setInterval(checkCurrentlyPlaying, 5000);

})();
