/* ==========================================================================
   PREMIUM BIRTHDAY APP LOGIC - SEQUENTIAL SURPRISE WIZARD & CAKE BUILDER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- APP STATE ---
    const state = {
        recipientName: 'My Friend',
        customMessage: '',
        theme: 'midnight',
        musicMode: 'synthesizer',
        lockDate: null,
        countdownInterval: null,
        isMusicPlaying: false,
        
        // Custom Quote (Step 3)
        quoteText: '"Count your life by smiles, not tears. Count your age by friends, not years."',
        quoteAuthor: '— John Lennon',
        
        // Polaroid Gallery Captions (Step 4)
        captions: [
            'Sweet beginnings & crazy laughs!',
            'Ready for our next big adventure!',
            'Wishing upon the brightest stars!'
        ],

        // Interactive Cake Maker State (Step 5)
        cakeFlavor: 'strawberry', // strawberry, chocolate, mint, velvet
        cakeFrosting: ['drips'],   // drips, sprinkles, stars (can multiple-select!)
        candlesCount: 5,           // 1, 3, 5
        candlesLit: false,
        candlesExtinguished: 0,
        
        // Audio Synthesizer Contexts
        audioContext: null,
        melodyPlaying: null,
        synthSchedulerActive: false
    };

    // --- DOM ELEMENTS ---
    const dom = {
        body: document.getElementById('appBody'),
        confettiCanvas: document.getElementById('confettiCanvas'),
        
        // Steps
        stepCountdown: document.getElementById('step-countdown'),
        stepUnwrap: document.getElementById('step-unwrap'),
        stepQuote: document.getElementById('step-quote'),
        stepPhotos: document.getElementById('step-photos'),
        stepCake: document.getElementById('step-cake'),
        
        // Countdown Elements
        timerRecipientName: document.getElementById('timerRecipientName'),
        daysVal: document.getElementById('daysVal'),
        hoursVal: document.getElementById('hoursVal'),
        minsVal: document.getElementById('minsVal'),
        secsVal: document.getElementById('secsVal'),
        
        // Unwrap Elements
        giftFriendName: document.getElementById('giftFriendName'),
        birthdayGiftBox: document.getElementById('birthdayGiftBox'),
        unwrapBtn: document.getElementById('unwrapBtn'),
        
        // Quote Elements
        quoteRecipientTitle: document.getElementById('quoteRecipientTitle'),
        birthdayQuoteText: document.getElementById('birthdayQuoteText'),
        birthdayQuoteAuthor: document.getElementById('birthdayQuoteAuthor'),
        btnToPhotos: document.getElementById('btn-to-photos'),
        
        // Photos Elements
        balloonsContainer: document.getElementById('balloonsContainer'),
        musicPlayerWidget: document.getElementById('musicPlayerWidget'),
        musicToggleBtn: document.getElementById('musicToggleBtn'),
        musicIcon: document.getElementById('musicIcon'),
        visualizer: document.getElementById('visualizer'),
        caption1Val: document.getElementById('caption1Val'),
        caption2Val: document.getElementById('caption2Val'),
        caption3Val: document.getElementById('caption3Val'),
        btnToCake: document.getElementById('btn-to-cake'),
        
        // Cake Elements
        cakeInstruction: document.getElementById('cakeInstruction'),
        birthdayCake: document.getElementById('birthdayCake'),
        cakeLayerBottom: document.getElementById('cakeLayerBottom'),
        cakeLayerTop: document.getElementById('cakeLayerTop'),
        cakeDrips: document.getElementById('cakeDrips'),
        cakeSprinkles: document.getElementById('cakeSprinkles'),
        cakeStars: document.getElementById('cakeStars'),
        candlesWrapper: document.getElementById('candlesWrapper'),
        btnLightCandles: document.getElementById('btn-light-candles'),
        
        // Envelope Modal Elements
        surpriseEnvelopeModal: document.getElementById('surpriseEnvelopeModal'),
        envelopeWrapper: document.getElementById('envelopeWrapper'),
        letterTitle: document.getElementById('letterTitle'),
        recipientMessage: document.getElementById('recipientMessage'),
        btnCloseEnvelopeModal: document.getElementById('btnCloseEnvelopeModal'),
        
        // Builder Controls
        builderToggleBtn: document.getElementById('builderToggleBtn'),
        builderChevron: document.getElementById('builderChevron'),
        builderPanel: document.getElementById('builderPanel'),
        generateLinkBtn: document.getElementById('generateLinkBtn'),
        
        // Form field inputs
        friendNameInput: document.getElementById('friendNameInput'),
        lockDateInput: document.getElementById('lockDateInput'),
        themeSelect: document.getElementById('themeSelect'),
        musicSelect: document.getElementById('musicSelect'),
        customQuoteInput: document.getElementById('customQuoteInput'),
        customQuoteAuthorInput: document.getElementById('customQuoteAuthorInput'),
        caption1Input: document.getElementById('caption1Input'),
        caption2Input: document.getElementById('caption2Input'),
        caption3Input: document.getElementById('caption3Input'),
        customMessageInput: document.getElementById('customMessageInput'),
        
        // Toast
        toastNotification: document.getElementById('toastNotification'),
        toastIcon: document.getElementById('toastIcon'),
        toastMessage: document.getElementById('toastMessage')
    };

    // ==========================================================================
    // 1. HIGH-PERFORMANCE CONFETTI ENGINE (CANVAS)
    // ==========================================================================
    const confetti = {
        ctx: dom.confettiCanvas.getContext('2d'),
        particles: [],
        colors: [
            '#ff3377', '#ff5e36', '#ffd700', '#10b981', '#00f0ff', 
            '#8b5cf6', '#ec4899', '#3b82f6', '#f59e0b', '#14b8a6'
        ],
        animationFrame: null,
        active: false,
        
        resize() {
            dom.confettiCanvas.width = window.innerWidth;
            dom.confettiCanvas.height = window.innerHeight;
        },
        
        createParticle(x, y, isExplosion = false) {
            const angle = isExplosion ? Math.random() * Math.PI * 2 : Math.PI + (Math.random() * 0.4 - 0.2);
            const speed = isExplosion ? Math.random() * 8 + 4 : Math.random() * 3 + 2;
            
            return {
                x: x,
                y: y,
                size: Math.random() * 8 + 6,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed + (isExplosion ? -2 : 0),
                gravity: 0.12,
                drag: 0.98,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 8 - 4,
                shape: Math.random() > 0.5 ? 'circle' : (Math.random() > 0.5 ? 'triangle' : 'rectangle'),
                opacity: 1,
                decay: Math.random() * 0.015 + 0.005
            };
        },
        
        burst(x, y, count = 60) {
            this.active = true;
            for (let i = 0; i < count; i++) {
                this.particles.push(this.createParticle(x, y, true));
            }
            this.startLoop();
        },

        spray(count = 5) {
            this.active = true;
            for (let i = 0; i < count; i++) {
                const p = this.createParticle(0, window.innerHeight * 0.8);
                p.vx = Math.random() * 8 + 5;
                p.vy = -(Math.random() * 10 + 8);
                this.particles.push(p);
            }
            for (let i = 0; i < count; i++) {
                const p = this.createParticle(window.innerWidth, window.innerHeight * 0.8);
                p.vx = -(Math.random() * 8 + 5);
                p.vy = -(Math.random() * 10 + 8);
                this.particles.push(p);
            }
            this.startLoop();
        },
        
        startLoop() {
            if (!this.animationFrame) {
                const step = () => {
                    this.update();
                    this.draw();
                    
                    if (this.particles.length > 0) {
                        this.animationFrame = requestAnimationFrame(step);
                    } else {
                        this.animationFrame = null;
                        this.active = false;
                        this.ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
                    }
                };
                this.animationFrame = requestAnimationFrame(step);
            }
        },
        
        update() {
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.vx *= p.drag;
                p.vy *= p.drag;
                p.vy += p.gravity;
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotationSpeed;
                p.opacity -= p.decay;
                
                if (p.y > window.innerHeight + 20 || p.x < -20 || p.x > window.innerWidth + 20 || p.opacity <= 0) {
                    this.particles.splice(i, 1);
                }
            }
        },
        
        draw() {
            this.ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
            
            for (let i = 0; i < this.particles.length; i++) {
                const p = this.particles[i];
                this.ctx.save();
                this.ctx.globalAlpha = p.opacity;
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate(p.rotation * Math.PI / 180);
                this.ctx.fillStyle = p.color;
                
                this.ctx.beginPath();
                if (p.shape === 'circle') {
                    this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                } else if (p.shape === 'triangle') {
                    this.ctx.moveTo(0, -p.size / 2);
                    this.ctx.lineTo(p.size / 2, p.size / 2);
                    this.ctx.lineTo(-p.size / 2, p.size / 2);
                    this.ctx.closePath();
                } else {
                    this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 2);
                }
                this.ctx.fill();
                this.ctx.restore();
            }
        }
    };
    
    window.addEventListener('resize', () => confetti.resize());
    confetti.resize();

    let sprayInterval = null;
    function startAmbientConfetti() {
        if (sprayInterval) clearInterval(sprayInterval);
        sprayInterval = setInterval(() => {
            // Only spray ambient confetti if quote, photos, or cake screen is visible
            const isCelebrationActive = !dom.stepQuote.classList.contains('hidden') || 
                                        !dom.stepPhotos.classList.contains('hidden') || 
                                        !dom.stepCake.classList.contains('hidden');
            if (isCelebrationActive && Math.random() > 0.45) {
                confetti.spray(3);
            }
        }, 1500);
    }

    // ==========================================================================
    // 2. POLYPHONIC AUDIO SYNTHESIS ENGINE (WEB AUDIO API)
    // ==========================================================================
    const music = {
        // Melodic notes for "Happy Birthday to You"
        melodyNotes: [
            ['C4', 0.5], ['C4', 0.5], ['D4', 1.0], ['C4', 1.0], ['F4', 1.0], ['E4', 2.0],
            ['C4', 0.5], ['C4', 0.5], ['D4', 1.0], ['C4', 1.0], ['G4', 1.0], ['F4', 2.0],
            ['C4', 0.5], ['C4', 0.5], ['C5', 1.0], ['A4', 1.0], ['F4', 1.0], ['E4', 1.0], ['D4', 2.0],
            ['A#4', 0.5], ['A#4', 0.5], ['A4', 1.0], ['F4', 1.0], ['G4', 1.0], ['F4', 2.0]
        ],

        // Bass/Accompaniment chords arpeggios: [note, start_beat, duration]
        // Grouped by bars (3 beats per bar, tempo is 3/4 waltz time)
        arpeggios: [
            // Bar 1 (C Major)
            ['C3', 0.0, 1.0], ['E3', 1.0, 1.0], ['G3', 2.0, 1.0],
            // Bar 2 (G Major)
            ['G2', 3.0, 1.0], ['B2', 4.0, 1.0], ['D3', 5.0, 1.0],
            // Bar 3 (G Major)
            ['G2', 6.0, 1.0], ['B2', 7.0, 1.0], ['D3', 8.0, 1.0],
            // Bar 4 (C Major)
            ['C3', 9.0, 1.0], ['E3', 10.0, 1.0], ['G3', 11.0, 1.0],
            // Bar 5 (C Major)
            ['C3', 12.0, 1.0], ['E3', 13.0, 1.0], ['G3', 14.0, 1.0],
            // Bar 6 (F Major)
            ['F2', 15.0, 1.0], ['A2', 16.0, 1.0], ['C3', 17.0, 1.0],
            // Bar 7 (C Major / G Major)
            ['C3', 18.0, 1.0], ['F2', 19.0, 1.0], ['G2', 20.0, 1.0],
            // Bar 8 (C Major)
            ['C3', 21.0, 1.5], ['E3', 22.5, 1.5]
        ],

        frequencies: {
            'G2': 98.00, 'A2': 110.00, 'B2': 123.47,
            'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
            'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
            'C5': 523.25
        },

        initAudio() {
            if (!state.audioContext) {
                state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (state.audioContext.state === 'suspended') {
                state.audioContext.resume();
            }
        },

        // Click / Pop synthesizer sound
        playPopSynth() {
            this.initAudio();
            const ctx = state.audioContext;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(140, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.08);
            
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        },

        // Correct answer chime synth
        playCorrectSynth() {
            this.initAudio();
            const ctx = state.audioContext;
            const now = ctx.currentTime;
            
            const playBell = (freq, delay) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + delay);
                
                gain.gain.setValueAtTime(0.15, now + delay);
                gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.5);
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + delay);
                osc.stop(now + delay + 0.5);
            };
            
            playBell(523.25, 0); // C5
            playBell(659.25, 0.1); // E5
            playBell(783.99, 0.2); // G5
            playBell(1046.50, 0.3); // C6
        },

        // Blow out candle sound
        playBlowSynth() {
            this.initAudio();
            const ctx = state.audioContext;
            
            const bufferSize = ctx.sampleRate * 0.25;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(600, ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.25);
            
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.5, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            noise.start();
            noise.stop(ctx.currentTime + 0.25);
        },

        // Paper rustle sound when envelope folds
        playRustleSynth() {
            this.initAudio();
            const ctx = state.audioContext;
            const bufferSize = ctx.sampleRate * 0.15;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(4000, ctx.currentTime);
            
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            noise.start();
            noise.stop(ctx.currentTime + 0.15);
        },

        // Polyphonic music box scheduler
        playHappyBirthday() {
            if (state.musicMode === 'none') return;
            this.initAudio();
            state.synthSchedulerActive = true;
            
            const ctx = state.audioContext;
            let time = ctx.currentTime + 0.1;
            const tempo = 100; // Sleek slower, music box waltz tempo (BPM)
            const beatDuration = 60 / tempo; // Duration of one beat in seconds

            // Voice scheduler: plays standard note
            const scheduleNote = (pitch, duration, startTime, isAccompaniment = false) => {
                if (!state.isMusicPlaying) return;
                
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                
                const freq = this.frequencies[pitch];
                if (!freq) return;
                
                osc.frequency.setValueAtTime(freq, startTime);
                
                if (state.musicMode === 'chime') {
                    // Chiptune / Retro style
                    osc.type = 'square';
                    gain.gain.setValueAtTime(isAccompaniment ? 0.04 : 0.08, startTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, startTime + (duration * beatDuration) - 0.03);
                } else {
                    // Ultra-premium Piano Music Box Polyphony
                    osc.type = isAccompaniment ? 'sine' : 'triangle';
                    
                    const attack = 0.03;
                    const peakVol = isAccompaniment ? 0.08 : 0.18;
                    
                    gain.gain.setValueAtTime(0.001, startTime);
                    gain.gain.linearRampToValueAtTime(peakVol, startTime + attack);
                    gain.gain.exponentialRampToValueAtTime(0.001, startTime + (duration * beatDuration) - 0.02);
                    
                    // Harmonic hammer arpeggio
                    if (!isAccompaniment) {
                        const harmonicOsc = ctx.createOscillator();
                        const harmonicGain = ctx.createGain();
                        harmonicOsc.type = 'sine';
                        harmonicOsc.frequency.setValueAtTime(freq * 3, startTime); // 3rd harmonic
                        harmonicGain.gain.setValueAtTime(0.03, startTime);
                        harmonicGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
                        
                        harmonicOsc.connect(harmonicGain);
                        harmonicGain.connect(ctx.destination);
                        
                        harmonicOsc.start(startTime);
                        harmonicOsc.stop(startTime + 0.15);
                    }
                }
                
                osc.start(startTime);
                osc.stop(startTime + (duration * beatDuration));
            };

            const scheduleMelodyLoop = () => {
                if (!state.isMusicPlaying) return;
                
                let localTime = time;
                
                // Track 1: Melody
                this.melodyNotes.forEach(note => {
                    const [pitch, duration] = note;
                    scheduleNote(pitch, duration, localTime, false);
                    localTime += duration * beatDuration;
                });
                
                // Track 2: Accompaniment Arpeggios (Chords)
                this.arpeggios.forEach(chordNote => {
                    const [pitch, startBeat, duration] = chordNote;
                    const chordStartTime = time + (startBeat * beatDuration);
                    scheduleNote(pitch, duration, chordStartTime, true);
                });
                
                const totalDuration = this.melodyNotes.reduce((sum, n) => sum + n[1], 0) * beatDuration;
                time += totalDuration;
                
                state.melodyPlaying = setTimeout(scheduleMelodyLoop, totalDuration * 1000);
            };

            scheduleMelodyLoop();
        },

        stopMelody() {
            state.synthSchedulerActive = false;
            if (state.melodyPlaying) {
                clearTimeout(state.melodyPlaying);
                state.melodyPlaying = null;
            }
        }
    };

    // Toggle Music Play Status
    function toggleMusic(forcePlay = null) {
        const nextState = forcePlay !== null ? forcePlay : !state.isMusicPlaying;
        
        if (nextState === state.isMusicPlaying) return;
        state.isMusicPlaying = nextState;

        if (state.isMusicPlaying) {
            dom.musicIcon.className = 'fa-solid fa-pause';
            dom.visualizer.classList.add('playing');
            music.playHappyBirthday();
        } else {
            dom.musicIcon.className = 'fa-solid fa-play';
            dom.visualizer.classList.remove('playing');
            music.stopMelody();
        }
    }

    dom.musicToggleBtn.addEventListener('click', () => toggleMusic());

    // ==========================================================================
    // 3. BASE64 URL PARAMETER CONFIGURATION (ENCODER / DECODER)
    // ==========================================================================
    const cardCodec = {
        encode(data) {
            const jsonStr = JSON.stringify(data);
            return btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (match, p1) => {
                return String.fromCharCode('0x' + p1);
            }));
        },

        decode(base64Str) {
            try {
                const jsonStr = decodeURIComponent(atob(base64Str).split('').map(c => {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));
                return JSON.parse(jsonStr);
            } catch (err) {
                console.error("Failed decoding surprise configuration payload:", err);
                return null;
            }
        }
    };

    // Setup and render custom variables from URL
    function loadUrlParams() {
        const params = new URLSearchParams(window.location.search);
        const dataParam = params.get('d');
        
        if (dataParam) {
            const config = cardCodec.decode(dataParam);
            if (config) {
                if (config.name) state.recipientName = config.name;
                if (config.msg) state.customMessage = config.msg;
                if (config.theme) state.theme = config.theme;
                if (config.music) state.musicMode = config.music;
                if (config.lock) state.lockDate = new Date(config.lock);
                if (config.quote) state.quoteText = config.quote;
                if (config.author) state.quoteAuthor = config.author;
                if (config.caps && config.caps.length === 3) state.captions = config.caps;
            }
        }
        
        // Update viewports
        applyTheme(state.theme);
        updateWishTexts();
        prefillBuilderForm();
        initAppFlow();
        initCakeStudio();
    }

    function applyTheme(themeName) {
        dom.body.className = '';
        dom.body.classList.add(`theme-${themeName}`);
        state.theme = themeName;
    }

    function updateWishTexts() {
        dom.timerRecipientName.textContent = state.recipientName;
        dom.giftFriendName.textContent = `Tap the box to unwrap your birthday surprise, ${state.recipientName}!`;
        dom.quoteRecipientTitle.textContent = `Happy Birthday, ${state.recipientName}!`;
        
        dom.birthdayQuoteText.textContent = state.quoteText;
        dom.birthdayQuoteAuthor.textContent = state.quoteAuthor;
        
        // Load Polaroid captions
        dom.caption1Val.textContent = state.captions[0];
        dom.caption2Val.textContent = state.captions[1];
        dom.caption3Val.textContent = state.captions[2];
        
        // Letter details
        dom.letterTitle.textContent = `Happy Birthday, ${state.recipientName}!`;
        if (state.customMessage.trim() !== '') {
            dom.recipientMessage.textContent = state.customMessage;
        } else {
            dom.recipientMessage.textContent = `Wishing you a year filled with sweet surprises, amazing adventures, and endless joy! You make the world a better, brighter place just by being in it. Have an absolutely wonderful day!`;
        }
    }

    function prefillBuilderForm() {
        dom.friendNameInput.value = state.recipientName === 'My Friend' ? '' : state.recipientName;
        dom.customMessageInput.value = state.customMessage;
        dom.themeSelect.value = state.theme;
        dom.musicSelect.value = state.musicMode;
        
        dom.customQuoteInput.value = state.quoteText;
        dom.customQuoteAuthorInput.value = state.quoteAuthor;
        dom.caption1Input.value = state.captions[0];
        dom.caption2Input.value = state.captions[1];
        dom.caption3Input.value = state.captions[2];
        
        if (state.lockDate) {
            const pad = (n) => n.toString().padStart(2, '0');
            dom.lockDateInput.value = `${state.lockDate.getFullYear()}-${pad(state.lockDate.getMonth()+1)}-${pad(state.lockDate.getDate())}T${pad(state.lockDate.getHours())}:${pad(state.lockDate.getMinutes())}`;
        }
    }

    // ==========================================================================
    // 4. WIZARD STEP NAVIGATION ENGINE
    // ==========================================================================
    function showStep(stepId) {
        const stepIds = ['step-countdown', 'step-unwrap', 'step-quote', 'step-photos', 'step-cake'];
        stepIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (id === stepId) {
                    el.classList.remove('hidden');
                } else {
                    el.classList.add('hidden');
                }
            }
        });
    }

    function initAppFlow() {
        const now = new Date();
        
        if (state.lockDate && state.lockDate > now) {
            showStep('step-countdown');
            runCountdown();
            if (state.countdownInterval) clearInterval(state.countdownInterval);
            state.countdownInterval = setInterval(runCountdown, 1000);
        } else {
            showStep('step-unwrap');
        }
    }

    function runCountdown() {
        const now = new Date();
        const difference = state.lockDate - now;
        
        if (difference <= 0) {
            clearInterval(state.countdownInterval);
            triggerUnlockAnimation();
            return;
        }
        
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        
        dom.daysVal.textContent = days.toString().padStart(2, '0');
        dom.hoursVal.textContent = hours.toString().padStart(2, '0');
        dom.minsVal.textContent = minutes.toString().padStart(2, '0');
        dom.secsVal.textContent = seconds.toString().padStart(2, '0');
    }

    function triggerUnlockAnimation() {
        dom.stepCountdown.style.transition = 'opacity 1s ease';
        dom.stepCountdown.style.opacity = '0';
        
        setTimeout(() => {
            dom.stepCountdown.classList.add('hidden');
            dom.stepCountdown.style.opacity = '';
            
            dom.stepUnwrap.classList.remove('hidden');
            dom.stepUnwrap.style.opacity = '0';
            
            setTimeout(() => {
                dom.stepUnwrap.style.transition = 'opacity 1s ease';
                dom.stepUnwrap.style.opacity = '1';
                showToast("✨ Countdown locked surprise unlocked! Pop open your gift box!", "fa-gift");
                confetti.spray(8);
                
                setTimeout(() => {
                    dom.stepUnwrap.style.transition = '';
                    dom.stepUnwrap.style.opacity = '';
                }, 1000);
            }, 100);
        }, 1000);
    }

    // ==========================================================================
    // 5. STEP 2: GIFT UNBOXING SURPRISE
    // ==========================================================================
    function unwrapGift() {
        const lid = document.querySelector('.gift-box-lid');
        const bow = document.querySelector('.gift-box-bow');
        
        if (lid) lid.style.transform = 'translateY(-150px) rotate(20deg) scale(0.8)';
        if (lid) lid.style.opacity = '0';
        if (bow) bow.style.transform = 'translateY(-180px) rotate(-20deg) scale(0.6)';
        if (bow) bow.style.opacity = '0';
        
        music.playPopSynth();
        
        setTimeout(() => {
            dom.stepUnwrap.style.transition = 'opacity 0.8s cubic-bezier(0.19, 1, 0.22, 1)';
            dom.stepUnwrap.style.opacity = '0';
            
            setTimeout(() => {
                if (lid) { lid.style.transform = ''; lid.style.opacity = ''; }
                if (bow) { bow.style.transform = ''; bow.style.opacity = ''; }
                dom.stepUnwrap.style.transition = '';
                dom.stepUnwrap.style.opacity = '';
                
                // Transition to Step 3: Quote screen
                showStep('step-quote');
                
                // Explosion
                confetti.burst(window.innerWidth / 2, window.innerHeight * 0.4, 120);
                setTimeout(() => confetti.spray(15), 500);
                
                // Start music & loops
                if (state.musicMode !== 'none') {
                    toggleMusic(true);
                }
                startAmbientConfetti();
                spawnBalloons();
            }, 800);
        }, 400);
    }

    dom.unwrapBtn.addEventListener('click', unwrapGift);
    dom.birthdayGiftBox.addEventListener('click', unwrapGift);

    // ==========================================================================
    // 6. POP-A-BALLOON GAME
    // ==========================================================================
    function spawnBalloons() {
        const balloonColors = ['#ff3377', '#ff5e36', '#ffd700', '#10b981', '#00f0ff', '#8b5cf6'];
        
        const createBalloon = () => {
            // Only continue spawning if any of the celebration pages are currently shown
            const isCelebrationActive = !dom.stepQuote.classList.contains('hidden') || 
                                        !dom.stepPhotos.classList.contains('hidden') || 
                                        !dom.stepCake.classList.contains('hidden');
            if (!isCelebrationActive) return;
            
            const balloon = document.createElement('div');
            balloon.classList.add('balloon');
            
            const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
            const size = Math.random() * 20 + 50;
            const left = Math.random() * (window.innerWidth - 80) + 10;
            const drift = Math.random() * 100 - 50;
            const rotate = Math.random() * 30 - 15;
            const duration = Math.random() * 7 + 9; // 9-16s float speed
            
            balloon.style.color = color;
            balloon.style.backgroundColor = color;
            balloon.style.width = `${size}px`;
            balloon.style.height = `${size * 1.25}px`;
            balloon.style.left = `${left}px`;
            balloon.style.setProperty('--drift', `${drift}px`);
            balloon.style.setProperty('--rotate', `${rotate}deg`);
            balloon.style.animationDuration = `${duration}s`;
            
            const string = document.createElement('div');
            string.classList.add('balloon-string');
            balloon.appendChild(string);
            
            balloon.addEventListener('click', (e) => {
                e.stopPropagation();
                music.playPopSynth();
                
                const rect = balloon.getBoundingClientRect();
                confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
                balloon.remove();
                
                setTimeout(createBalloon, 2500);
            });
            
            dom.balloonsContainer.appendChild(balloon);
            
            setTimeout(() => {
                if (balloon.parentNode) {
                    balloon.remove();
                    createBalloon();
                }
            }, duration * 1000);
        };

        for (let i = 0; i < 5; i++) {
            setTimeout(createBalloon, i * 2000);
        }
    }

    // ==========================================================================
    // 7. STEP 3 & 4 BUTTON ACTIONS
    // ==========================================================================
    dom.btnToPhotos.addEventListener('click', () => {
        music.playPopSynth();
        showStep('step-photos');
        spawnBalloons(); // Ensure balloons are actively spawning
    });

    dom.btnToCake.addEventListener('click', () => {
        music.playPopSynth();
        showStep('step-cake');
    });

    // ==========================================================================
    // 8. STEP 5: INTERACTIVE CAKE BUILDER ENGINE
    // ==========================================================================
    const flavorColors = {
        strawberry: { dark: '#c25985', light: '#f6b5d0' },
        chocolate: { dark: '#5c3d2e', light: '#815438' },
        mint: { dark: '#16a085', light: '#a9dfbf' },
        velvet: { dark: '#922b21', light: '#d98880' }
    };

    function applyCakeFlavor(flavor) {
        const colors = flavorColors[flavor] || flavorColors.strawberry;
        document.documentElement.style.setProperty('--cake-flavor-color', colors.dark);
        document.documentElement.style.setProperty('--cake-flavor-color-light', colors.light);
    }

    function renderCandles() {
        dom.candlesWrapper.innerHTML = '';
        state.candlesLit = false;
        state.candlesExtinguished = 0;
        dom.cakeInstruction.textContent = "Assemble your cake flavors and styling! 🎂";
        dom.cakeInstruction.style.color = "";
        
        const count = state.candlesCount;
        for (let i = 0; i < count; i++) {
            const candle = document.createElement('div');
            candle.className = 'candle';
            
            const wick = document.createElement('div');
            wick.className = 'candle-wick';
            
            const flame = document.createElement('div');
            flame.className = 'flame';
            
            const body = document.createElement('div');
            body.className = 'candle-body';
            
            candle.appendChild(wick);
            candle.appendChild(flame);
            candle.appendChild(body);
            
            // Blow out candle clicking logic
            candle.addEventListener('click', () => {
                if (!state.candlesLit) {
                    showToast("🕯️ Click 'Light the Candles!' first before blowing them out!", "fa-fire-burner", true);
                    return;
                }
                if (candle.classList.contains('extinguished')) return;
                
                candle.classList.add('extinguished');
                state.candlesExtinguished++;
                
                music.playBlowSynth();
                
                const rect = candle.getBoundingClientRect();
                emitSmoke(rect.left + rect.width / 2, rect.top);
                confetti.burst(rect.left + rect.width / 2, rect.top, 12);
                
                if (state.candlesExtinguished === state.candlesCount) {
                    triggerCakeWishCelebration();
                }
            });
            
            dom.candlesWrapper.appendChild(candle);
        }
    }

    function emitSmoke(x, y) {
        for (let i = 0; i < 4; i++) {
            const smoke = document.createElement('div');
            smoke.classList.add('smoke-particle');
            smoke.style.left = `${x}px`;
            smoke.style.top = `${y}px`;
            smoke.style.setProperty('--drift', `${Math.random() * 30 - 15}px`);
            
            document.body.appendChild(smoke);
            setTimeout(() => smoke.remove(), 1200);
        }
    }

    function triggerCakeWishCelebration() {
        dom.cakeInstruction.textContent = "💫 Your Birthday Wish has been Sent! 💫";
        dom.cakeInstruction.style.color = "#10b981";
        
        showToast("🎂 Happy Birthday! All candles are blown out. Wishes sent to the universe!", "fa-wand-magic-sparkles");
        confetti.burst(window.innerWidth / 2, window.innerHeight * 0.5, 120);
        setTimeout(() => confetti.spray(18), 300);
        
        // Open the final unboxing envelope with dramatic delay
        setTimeout(() => {
            openSurpriseEnvelopeModal();
        }, 2200);
    }

    function openSurpriseEnvelopeModal() {
        dom.surpriseEnvelopeModal.classList.remove('hidden');
        dom.envelopeWrapper.classList.remove('open');
        
        music.playRustleSynth();
        
        setTimeout(() => {
            dom.envelopeWrapper.classList.add('open');
            music.playCorrectSynth();
            
            confetti.burst(window.innerWidth / 2, window.innerHeight * 0.3, 100);
            setTimeout(() => confetti.spray(20), 500);
        }, 800);
    }

    function initCakeStudio() {
        // Flavor Selector buttons
        const chips = document.querySelectorAll('.color-chips .chip');
        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                music.playPopSynth();
                chips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                state.cakeFlavor = chip.dataset.flavor;
                applyCakeFlavor(state.cakeFlavor);
            });
        });

        // Frosting Style Toggle buttons
        const frostingToggles = document.querySelectorAll('[data-frosting]');
        frostingToggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                music.playPopSynth();
                toggle.classList.toggle('active');
                
                const type = toggle.dataset.frosting;
                const target = document.getElementById(
                    type === 'drips' ? 'cakeDrips' :
                    type === 'sprinkles' ? 'cakeSprinkles' : 'cakeStars'
                );
                
                if (target) {
                    if (toggle.classList.contains('active')) {
                        target.classList.remove('hidden');
                    } else {
                        target.classList.add('hidden');
                    }
                }
            });
        });

        // Candle Count Selector buttons
        const candleToggles = document.querySelectorAll('[data-candles]');
        candleToggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                music.playPopSynth();
                candleToggles.forEach(t => t.classList.remove('active'));
                toggle.classList.add('active');
                
                state.candlesCount = parseInt(toggle.dataset.candles);
                renderCandles();
            });
        });

        // Light Candles Action
        dom.btnLightCandles.addEventListener('click', () => {
            music.playPopSynth();
            
            const flames = dom.candlesWrapper.querySelectorAll('.flame');
            const candles = dom.candlesWrapper.querySelectorAll('.candle');
            
            if (flames.length === 0) return;
            
            candles.forEach(c => c.classList.remove('extinguished'));
            flames.forEach(f => f.classList.add('lit'));
            
            state.candlesLit = true;
            state.candlesExtinguished = 0;
            
            dom.cakeInstruction.textContent = "💨 Now blow out the candles! (Click/tap to blow)";
            dom.cakeInstruction.style.color = "var(--primary-color)";
            
            music.playCorrectSynth();
            confetti.burst(window.innerWidth / 2, window.innerHeight * 0.5, 30);
        });

        // Initial render
        applyCakeFlavor(state.cakeFlavor);
        renderCandles();
    }

    // Envelope Close Controls
    dom.btnCloseEnvelopeModal.addEventListener('click', () => {
        music.playPopSynth();
        dom.surpriseEnvelopeModal.classList.add('hidden');
        dom.envelopeWrapper.classList.remove('open');
    });

    // Close envelope on clicking backdrop
    document.querySelector('.envelope-modal-backdrop').addEventListener('click', () => {
        music.playPopSynth();
        dom.surpriseEnvelopeModal.classList.add('hidden');
        dom.envelopeWrapper.classList.remove('open');
    });

    // ==========================================================================
    // 9. CONFIGURATOR DRAWER & URL COMPRESSOR
    // ==========================================================================
    dom.builderToggleBtn.addEventListener('click', () => {
        const isCollapsed = dom.builderPanel.classList.contains('collapsed');
        
        if (isCollapsed) {
            dom.builderPanel.classList.remove('collapsed');
            dom.builderChevron.style.transform = 'rotate(180deg)';
        } else {
            dom.builderPanel.classList.add('collapsed');
            dom.builderChevron.style.transform = 'rotate(0deg)';
        }
    });

    dom.themeSelect.addEventListener('change', (e) => {
        applyTheme(e.target.value);
    });

    dom.generateLinkBtn.addEventListener('click', () => {
        const nameVal = dom.friendNameInput.value.trim();
        const lockVal = dom.lockDateInput.value;
        const themeVal = dom.themeSelect.value;
        const musicVal = dom.musicSelect.value;
        
        const quoteVal = dom.customQuoteInput.value.trim();
        const authorVal = dom.customQuoteAuthorInput.value.trim();
        const cap1 = dom.caption1Input.value.trim();
        const cap2 = dom.caption2Input.value.trim();
        const cap3 = dom.caption3Input.value.trim();
        const msgVal = dom.customMessageInput.value.trim();
        
        if (nameVal === '') {
            showToast("Friend's name is required!", "fa-triangle-exclamation", true);
            dom.friendNameInput.focus();
            return;
        }

        // Gather all customized items into a package object
        const customData = {
            name: nameVal,
            theme: themeVal,
            music: musicVal
        };

        if (msgVal !== '') customData.msg = msgVal;
        if (lockVal !== '') customData.lock = new Date(lockVal).toISOString();
        if (quoteVal !== '') customData.quote = quoteVal;
        if (authorVal !== '') customData.author = authorVal;
        
        const capsArr = [];
        capsArr.push(cap1 || state.captions[0]);
        capsArr.push(cap2 || state.captions[1]);
        capsArr.push(cap3 || state.captions[2]);
        customData.caps = capsArr;

        const encodedData = cardCodec.encode(customData);
        
        const baseUrl = window.location.href.split('?')[0];
        const shareableUrl = `${baseUrl}?d=${encodedData}`;
        
        navigator.clipboard.writeText(shareableUrl).then(() => {
            showToast("🎉 Magical customized surprise link copied! Send it to your friend!", "fa-check");
            dom.builderPanel.classList.add('collapsed');
            dom.builderChevron.style.transform = 'rotate(0deg)';
        }).catch(err => {
            console.error("Failed copy clipboard:", err);
            prompt("Successfully compiled! Copy your custom link manually below:", shareableUrl);
        });
    });

    // ==========================================================================
    // 10. TOAST NOTIFICATION STACK
    // ==========================================================================
    let toastTimeout = null;
    function showToast(message, iconClass = "fa-check", isError = false) {
        if (toastTimeout) clearTimeout(toastTimeout);
        
        dom.toastMessage.textContent = message;
        dom.toastIcon.className = `fa-solid ${iconClass} toast-icon`;
        
        if (isError) {
            dom.toastNotification.classList.add('error-toast');
        } else {
            dom.toastNotification.classList.remove('error-toast');
        }
        
        // Remove 'hidden' before adding 'active' to ensure sliding works
        dom.toastNotification.classList.remove('hidden');
        dom.toastNotification.classList.add('active');
        
        toastTimeout = setTimeout(() => {
            dom.toastNotification.classList.remove('active');
            
            // Re-add 'hidden' after slide-out animation finishes (400ms)
            setTimeout(() => {
                if (!dom.toastNotification.classList.contains('active')) {
                    dom.toastNotification.classList.add('hidden');
                }
            }, 400);
        }, 5000);
    }

    // --- LANDING EXECUTION ---
    loadUrlParams();
});
