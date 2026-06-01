// ==================================================
// Praveen's Viral Poster Studio - Application Logic
// ==================================================

// State Management
const state = {
  template: 'tech-hero',
  photoUrl: null, // Custom uploaded photo
  photoPreset: 'blazer', // 'blazer' or 'bomber'
  transform: {
    scale: 1.0,
    x: 0,
    y: 0
  },
  filters: {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    feather: 20,
    glow: 10,
    glowColor: '#ff7700'
  },
  content: {
    brandText: 'Guide IT Solutions',
    mainHeading: 'Become an AI & Tech Hero',
    subHeading: '15 DAYS',
    badgeText: 'NO EDUCATION REQUIRED • NO SKILLS REQUIRED',
    points: [
      '🚀 AI Tools Masterclass',
      '💻 Real Project Building',
      '🗣️ Learn in Mother Tongue',
      '📈 Guaranteed Career Growth'
    ],
    phone: '8884162999',
    web: 'www.guideitsol.com'
  },
  theme: {
    primary: '#00d2ff',
    secondary: '#ff6600'
  },
  audio: {
    isPlaying: false,
    track: 1,
    volume: 0.5,
    beatReactive: true,
    visualizerStyle: 'bars'
  }
};

// 365 Poster Idea Prompts Data
let allPrompts = [];
const fallbackPrompts = [
  { "category": "Themes & Styles", "text": "Minimalist landscape", "title": "Minimalist landscape", "subtitle": "THEMES & STYLES", "points": ["✨ Turn potential to power", "🎓 No education required", "📋 Step-by-step guidance", "🎯 Build your bright future"], "color1": "#1e3a8a", "color2": "#ff6600" },
  { "category": "Concepts & Subjects", "text": "Coffee shop promotion", "title": "Coffee shop promotion", "subtitle": "CONCEPTS & SUBJECTS", "points": ["☕ Fresh brewed taste", "🥐 Homemade pastries", "🌱 100% Organic", "✨ Warm cozy space"], "color1": "#c4a482", "color2": "#6f4e37" },
  { "category": "Concepts & Subjects", "text": "Yoga class advertisement", "title": "Yoga class advertisement", "subtitle": "CONCEPTS & SUBJECTS", "points": ["🧘 Guided mindfulness", "🍃 Relax & breathe", "✨ Find inner balance", "💪 Daily wellness routine"], "color1": "#10b981", "color2": "#06b6d4" },
  { "category": "Concepts & Subjects", "text": "\"Dream Big\" motivational poster", "title": "Dream Big", "subtitle": "MOTIVATION", "points": ["✨ Turn potential to power", "🎓 No education required", "📋 Step-by-step guidance", "🎯 Build your bright future"], "color1": "#1e3a8a", "color2": "#ff6600" }
];

// Web Audio API Synth Engine
let audioCtx = null;
let analyserNode = null;
let audioDestination = null; // Stream node for recording
let synthInterval = null;
let beatTime = 0;
let currentBpm = 126;

// Audio Node Cache
let kickOsc = null;
let bassOsc = null;

// Initialize Web Audio Engine
function initAudio() {
  if (audioCtx) return;
  
  // Create Audio Context (standard fallback)
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();
  
  // Create Analyser
  analyserNode = audioCtx.createAnalyser();
  analyserNode.fftSize = 256;
  
  // Destination for Recording
  audioDestination = audioCtx.createMediaStreamDestination();
}

// Synth Beat Sequencer
function startSequencer(trackId) {
  stopSequencer();
  initAudio();
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  beatTime = 0;
  
  if (trackId === 1) {
    currentBpm = 128; // Techno / Cyberpunk
    runSequencer1();
  } else if (trackId === 2) {
    currentBpm = 124; // Tech-House
    runSequencer2();
  } else {
    currentBpm = 85; // Lofi Ambient
    runSequencer3();
  }
  
  state.audio.isPlaying = true;
  updatePlayButton();
}

function stopSequencer() {
  if (synthInterval) {
    clearInterval(synthInterval);
    synthInterval = null;
  }
  state.audio.isPlaying = false;
  updatePlayButton();
  
  // Reset beat scales in DOM
  document.documentElement.style.setProperty('--beat-scale', '1');
  document.documentElement.style.setProperty('--beat-intensity', '0');
}

// Track 1: Cybernetic Bassline (128 BPM Techno)
function runSequencer1() {
  const stepTimeMs = (60000 / currentBpm) / 2; // Eighth notes
  
  synthInterval = setInterval(() => {
    if (!state.audio.isPlaying) return;
    
    const time = audioCtx.currentTime;
    const step = beatTime % 16;
    
    // Gain control for main output mix
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(state.audio.volume * 0.7, time);
    masterGain.connect(analyserNode);
    masterGain.connect(audioDestination);
    analyserNode.connect(audioCtx.destination);

    // KICK DRUM (Steps 0, 4, 8, 12)
    if (step % 4 === 0) {
      playKick(time, masterGain);
    }
    
    // CYBER BASSLINE
    // Step notes (16 step sequence in E minor / D)
    const notes = [41.2, 41.2, 48.9, 41.2, 36.7, 36.7, 48.9, 41.2, 41.2, 41.2, 48.9, 41.2, 38.8, 38.8, 48.9, 41.2];
    const bassNote = notes[step];
    if (step % 2 !== 0) { // Offbeat bass
      playSynthBass(time, bassNote, stepTimeMs / 1000 * 0.8, masterGain);
    }
    
    // HI-HAT (Offbeats: 2, 6, 10, 14)
    if (step % 4 === 2) {
      playHihat(time, masterGain);
    }

    // CLAP (Steps 4, 12)
    if (step === 4 || step === 12) {
      playSnare(time, masterGain);
    }

    beatTime++;
  }, stepTimeMs);
}

// Track 2: Upbeat Tech-House
function runSequencer2() {
  const stepTimeMs = (60000 / currentBpm) / 2;
  
  synthInterval = setInterval(() => {
    if (!state.audio.isPlaying) return;
    
    const time = audioCtx.currentTime;
    const step = beatTime % 16;
    
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(state.audio.volume * 0.8, time);
    masterGain.connect(analyserNode);
    masterGain.connect(audioDestination);
    analyserNode.connect(audioCtx.destination);

    // KICK (Every beat: 0, 4, 8, 12)
    if (step % 4 === 0) {
      playKick(time, masterGain, 130, 45); // punchier tech kick
    }
    
    // CHORD SYNTH PULSES (Offbeat house chords)
    const chordNotes = [
      [196, 246.9, 293.7], // G major
      [196, 246.9, 293.7],
      [220, 261.6, 329.6], // A minor
      [164.8, 196, 246.9]  // E minor
    ];
    
    if (step % 4 === 2) {
      const chordIndex = Math.floor(step / 4);
      playChords(time, chordNotes[chordIndex], 0.15, masterGain);
    }
    
    // HI-HAT
    if (step % 2 === 1) {
      playHihat(time, masterGain, 0.05);
    }

    beatTime++;
  }, stepTimeMs);
}

// Track 3: Future Lofi Ambient Chill
function runSequencer3() {
  const stepTimeMs = (60000 / currentBpm) / 2; // slow BPM
  
  synthInterval = setInterval(() => {
    if (!state.audio.isPlaying) return;
    
    const time = audioCtx.currentTime;
    const step = beatTime % 16;
    
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(state.audio.volume * 0.6, time);
    masterGain.connect(analyserNode);
    masterGain.connect(audioDestination);
    analyserNode.connect(audioCtx.destination);

    // LOFI SUB KICK (Steps 0, 8, 11)
    if (step === 0 || step === 8 || step === 11) {
      playKick(time, masterGain, 80, 35, 0.4); // soft long bass kick
    }
    
    // LOFI RIM SNARE (Steps 4, 12)
    if (step === 4 || step === 12) {
      playRimShot(time, masterGain);
    }
    
    // CHILL RHODES CHORDS
    const chords = [
      [261.6, 329.6, 392.0, 493.9], // Cmaj7
      [220.0, 261.6, 329.6, 392.0]  // Am7
    ];
    if (step === 0 || step === 8) {
      const chord = chords[step === 0 ? 0 : 1];
      playChords(time, chord, 1.2, masterGain, 'triangle');
    }

    beatTime++;
  }, stepTimeMs);
}

// SYNTH INSTRUMENT UTILITIES
function playKick(time, destination, startFreq = 150, endFreq = 40, duration = 0.3) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(destination);
  
  osc.frequency.setValueAtTime(startFreq, time);
  osc.frequency.exponentialRampToValueAtTime(endFreq, time + duration);
  
  gain.gain.setValueAtTime(1.2, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
  
  osc.start(time);
  osc.stop(time + duration);
}

function playSynthBass(time, freq, duration, destination) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, time);
  
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(200, time);
  filter.frequency.exponentialRampToValueAtTime(1200, time + 0.05);
  filter.frequency.exponentialRampToValueAtTime(150, time + duration);
  
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  
  gain.gain.setValueAtTime(0.7, time);
  gain.gain.linearRampToValueAtTime(0.4, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
  
  osc.start(time);
  osc.stop(time + duration);
}

function playHihat(time, destination, volume = 0.12) {
  // Create noise source buffer
  const bufferSize = audioCtx.sampleRate * 0.05; // very short click
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(8000, time);
  
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.04);
  
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  
  noise.start(time);
  noise.stop(time + 0.05);
}

function playSnare(time, destination) {
  // Snare uses a noise sweep mixed with a short tone
  const bufferSize = audioCtx.sampleRate * 0.15;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  
  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(1000, time);
  
  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.35, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
  
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(destination);
  
  // Snap tone
  const osc = audioCtx.createOscillator();
  const oscGain = audioCtx.createGain();
  osc.frequency.setValueAtTime(180, time);
  oscGain.gain.setValueAtTime(0.4, time);
  oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
  
  osc.connect(oscGain);
  oscGain.connect(destination);
  
  noise.start(time);
  osc.start(time);
  
  noise.stop(time + 0.15);
  osc.stop(time + 0.15);
}

function playRimShot(time, destination) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(320, time);
  osc.frequency.exponentialRampToValueAtTime(600, time + 0.02);
  
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, time);
  
  gain.gain.setValueAtTime(0.5, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.08);
  
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  
  osc.start(time);
  osc.stop(time + 0.08);
}

function playChords(time, frequencies, duration, destination, waveType = 'sawtooth') {
  frequencies.forEach(freq => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    
    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, time);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, time);
    filter.frequency.exponentialRampToValueAtTime(1400, time + 0.1);
    filter.frequency.exponentialRampToValueAtTime(450, time + duration);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    
    gain.gain.setValueAtTime(0.12, time);
    gain.gain.linearRampToValueAtTime(0.15, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.005, time + duration);
    
    osc.start(time);
    osc.stop(time + duration);
  });
}

// DOM Setup & Bindings
document.addEventListener('DOMContentLoaded', () => {
  setupEditorUI();
  setupTemplates();
  setupAudioListeners();
  setupCanvasRenderers();
  updatePosterDOM();
  
  // Set default photo to blazer
  loadPresetPhoto('blazer');

  // Trigger self-healing background asset copy
  verifyAndCopyAssets();
});

// Setup Accordion Toggles & Inputs
function setupEditorUI() {
  // Accordion Section Toggle
  const cardHeaders = document.querySelectorAll('.card-header');
  cardHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const card = header.parentElement;
      const isActive = card.classList.contains('active');
      
      // Close all cards
      document.querySelectorAll('.control-card').forEach(c => c.classList.remove('active'));
      
      // Toggle current
      if (!isActive) {
        card.classList.add('active');
      }
    });
  });

  // Photo uploads
  const fileInput = document.getElementById('photo-file');
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        state.photoUrl = event.target.result;
        state.photoPreset = null;
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        updatePosterDOM();
      };
      reader.readAsDataURL(file);
    }
  });

  // Preset Buttons
  document.getElementById('btn-preset-blazer').addEventListener('click', () => {
    loadPresetPhoto('blazer');
  });
  document.getElementById('btn-preset-bomber').addEventListener('click', () => {
    loadPresetPhoto('bomber');
  });

  // Slider handlers
  bindSlider('img-scale', 'val-scale', (val) => {
    state.transform.scale = parseFloat(val);
    updatePosterDOM();
  }, 'x');
  
  bindSlider('img-x', 'val-x', (val) => {
    state.transform.x = parseInt(val);
    updatePosterDOM();
  }, 'px');

  bindSlider('img-y', 'val-y', (val) => {
    state.transform.y = parseInt(val);
    updatePosterDOM();
  }, 'px');

  // Filter adjustments
  bindSlider('filter-bright', null, (val) => {
    state.filters.brightness = parseInt(val);
    updatePosterDOM();
  });
  bindSlider('filter-contrast', null, (val) => {
    state.filters.contrast = parseInt(val);
    updatePosterDOM();
  });
  bindSlider('filter-saturate', null, (val) => {
    state.filters.saturation = parseInt(val);
    updatePosterDOM();
  });
  bindSlider('filter-feather', null, (val) => {
    state.filters.feather = parseInt(val);
    updatePosterDOM();
  });
  bindSlider('filter-shadow', null, (val) => {
    state.filters.glow = parseInt(val);
    updatePosterDOM();
  });
  
  document.getElementById('shadow-color').addEventListener('input', (e) => {
    state.filters.glowColor = e.target.value;
    updatePosterDOM();
  });

  // Text Bindings
  bindInput('brand-text', 'brandText');
  bindInput('main-heading', 'mainHeading');
  bindInput('sub-heading', 'subHeading');
  bindInput('badge-text', 'badgeText');
  bindInput('phone-text', 'phone');
  bindInput('web-text', 'web');

  // Highlights Points
  for (let i = 1; i <= 4; i++) {
    document.getElementById(`point-${i}`).addEventListener('input', (e) => {
      state.content.points[i - 1] = e.target.value;
      updatePosterDOM();
    });
  }

  // Theme Colors
  document.getElementById('primary-color').addEventListener('input', (e) => {
    state.theme.primary = e.target.value;
    document.documentElement.style.setProperty('--poster-primary', e.target.value);
    document.documentElement.style.setProperty('--primary-rgb', hexToRgb(e.target.value));
  });
  document.getElementById('secondary-color').addEventListener('input', (e) => {
    state.theme.secondary = e.target.value;
    document.documentElement.style.setProperty('--poster-secondary', e.target.value);
    document.documentElement.style.setProperty('--secondary-rgb', hexToRgb(e.target.value));
  });

  // Export buttons
  document.getElementById('btn-export-png').addEventListener('click', exportPNG);
  document.getElementById('btn-export-video').addEventListener('click', startRecordingVideo);

  // Populate & Handle Uniposter 365 Prompts Calendar
  const promptSelect = document.getElementById('prompt-select');
  const applyPromptBtn = document.getElementById('btn-apply-prompt');
  const daySlider = document.getElementById('day-slider');
  const valDay = document.getElementById('val-day');
  const promptSearch = document.getElementById('prompt-search');

  function populatePrompts(filterText = '') {
    if (!promptSelect) return;
    promptSelect.innerHTML = '';
    const searchLower = filterText.toLowerCase().trim();
    
    allPrompts.forEach((item, idx) => {
      const dayNum = idx + 1;
      const displayText = `Day ${dayNum}: [${item.category}] ${item.text}`;
      
      if (searchLower === '' || displayText.toLowerCase().includes(searchLower)) {
        const option = document.createElement('option');
        option.value = idx;
        option.textContent = displayText;
        promptSelect.appendChild(option);
      }
    });
  }

  // Load prompts from prompts.json via HTTP fetch
  fetch('/prompts.json')
    .then(res => res.json())
    .then(data => {
      allPrompts = data;
      populatePrompts();
      // Select the first prompt by default
      if (promptSelect && promptSelect.options.length > 0) {
        promptSelect.value = 0;
      }
    })
    .catch(err => {
      console.warn("Could not fetch prompts.json, loading fallback prompts:", err);
      allPrompts = fallbackPrompts;
      populatePrompts();
    });

  // Slider interaction
  if (daySlider) {
    daySlider.addEventListener('input', (e) => {
      const day = parseInt(e.target.value);
      if (valDay) valDay.textContent = `Day ${day}`;
      
      // Clear search so we can find this index
      if (promptSearch && promptSearch.value !== '') {
        promptSearch.value = '';
        populatePrompts();
      }
      
      if (promptSelect) {
        promptSelect.value = day - 1;
        const selectedOption = promptSelect.options[promptSelect.selectedIndex];
        if (selectedOption) {
          selectedOption.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    });
  }

  // Search input interaction
  if (promptSearch) {
    promptSearch.addEventListener('input', (e) => {
      populatePrompts(e.target.value);
    });
  }

  // Double click select option to apply immediately
  if (promptSelect) {
    promptSelect.addEventListener('dblclick', applySelectedPrompt);
  }

  function applySelectedPrompt() {
    if (!promptSelect) return;
    const idx = parseInt(promptSelect.value);
    if (isNaN(idx)) return;
    
    const item = allPrompts[idx];
    if (item) {
      // Update text fields in UI
      document.getElementById('main-heading').value = item.title;
      document.getElementById('sub-heading').value = item.subtitle;
      
      state.content.mainHeading = item.title;
      state.content.subHeading = item.subtitle;

      if (item.points && Array.isArray(item.points)) {
        item.points.forEach((pt, i) => {
          const input = document.getElementById(`point-${i + 1}`);
          if (input) {
            input.value = pt;
            state.content.points[i] = pt;
          }
        });
      }

      // Update theme colors
      document.getElementById('primary-color').value = item.color1;
      document.getElementById('secondary-color').value = item.color2;
      
      state.theme.primary = item.color1;
      state.theme.secondary = item.color2;

      document.documentElement.style.setProperty('--poster-primary', item.color1);
      document.documentElement.style.setProperty('--primary-rgb', hexToRgb(item.color1));
      
      document.documentElement.style.setProperty('--poster-secondary', item.color2);
      document.documentElement.style.setProperty('--secondary-rgb', hexToRgb(item.color2));

      // Sync slider if needed
      if (daySlider) {
        daySlider.value = idx + 1;
        if (valDay) valDay.textContent = `Day ${idx + 1}`;
      }

      updatePosterDOM();
    }
  }

  if (applyPromptBtn) {
    applyPromptBtn.addEventListener('click', applySelectedPrompt);
  }
}

// Helpers for bindings
function bindSlider(id, valId, callback, suffix = '') {
  const el = document.getElementById(id);
  el.addEventListener('input', (e) => {
    if (valId) {
      document.getElementById(valId).textContent = e.target.value + suffix;
    }
    callback(e.target.value);
  });
}

function bindInput(id, stateKey) {
  const el = document.getElementById(id);
  el.addEventListener('input', (e) => {
    state.content[stateKey] = e.target.value;
    updatePosterDOM();
  });
}

// Setup Template Selector
function setupTemplates() {
  const thumbs = document.querySelectorAll('.template-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      
      const tName = thumb.dataset.template;
      state.template = tName;
      
      const poster = document.getElementById('poster-element');
      poster.className = `poster-card template-${tName} beat-element`;
      
      // Update template layout
      if (tName === 'warm-inspiration') {
        // Adjust for quote style
        document.getElementById('main-heading').value = '"Don\'t Just Dream About The Future, Build It!"';
        state.content.mainHeading = '"Don\'t Just Dream About The Future, Build It!"';
        document.getElementById('sub-heading').value = 'GUIDE IT SOLUTIONS';
        state.content.subHeading = 'GUIDE IT SOLUTIONS';
      } else if (tName === 'clean-editorial') {
        document.getElementById('main-heading').value = 'NEXT GENERATION AI ACADEMY';
        state.content.mainHeading = 'NEXT GENERATION AI ACADEMY';
        document.getElementById('sub-heading').value = 'GUIDE IT';
        state.content.subHeading = 'GUIDE IT';
      } else {
        document.getElementById('main-heading').value = 'Become an AI & Tech Hero';
        state.content.mainHeading = 'Become an AI & Tech Hero';
        document.getElementById('sub-heading').value = '15 DAYS';
        state.content.subHeading = '15 DAYS';
      }
      
      updatePosterDOM();
    });
  });
}

// Preset Photo Loader
function loadPresetPhoto(type) {
  state.photoPreset = type;
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  
  if (type === 'blazer') {
    document.getElementById('btn-preset-blazer').classList.add('active');
    // Relative served URL
    state.photoUrl = '/public/assets/photo_blazer.png';
  } else {
    document.getElementById('btn-preset-bomber').classList.add('active');
    state.photoUrl = '/public/assets/photo_bomber.png';
  }
  updatePosterDOM();
}

// Setup Audio Listeners
function setupAudioListeners() {
  const playBtn = document.getElementById('btn-play-music');
  playBtn.addEventListener('click', () => {
    if (state.audio.isPlaying) {
      stopSequencer();
    } else {
      startSequencer(state.audio.track);
    }
  });

  const tracks = document.querySelectorAll('.music-track');
  tracks.forEach(track => {
    track.addEventListener('click', () => {
      tracks.forEach(t => {
        t.classList.remove('active');
        t.querySelector('.track-status').textContent = 'SELECT';
      });
      track.classList.add('active');
      track.querySelector('.track-status').textContent = 'ACTIVE';
      
      const trackId = parseInt(track.dataset.track);
      state.audio.track = trackId;
      
      if (state.audio.isPlaying) {
        startSequencer(trackId);
      }
    });
  });

  const volumeSlider = document.getElementById('volume-control');
  volumeSlider.addEventListener('input', (e) => {
    state.audio.volume = parseFloat(e.target.value);
  });

  document.getElementById('toggle-beat-react').addEventListener('change', (e) => {
    state.audio.beatReactive = e.target.checked;
    if (!e.target.checked) {
      document.documentElement.style.setProperty('--beat-scale', '1');
      document.documentElement.style.setProperty('--beat-intensity', '0');
    }
  });

  document.getElementById('visualizer-style').addEventListener('change', (e) => {
    state.audio.visualizerStyle = e.target.value;
  });
}

function updatePlayButton() {
  const playBtn = document.getElementById('btn-play-music');
  const span = playBtn.querySelector('span');
  const svg = playBtn.querySelector('svg');
  
  if (state.audio.isPlaying) {
    span.textContent = 'Pause Music';
    svg.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';
  } else {
    span.textContent = 'Play Music';
    svg.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
  }
}

// Update DOM elements on the Poster Card
function updatePosterDOM() {
  // Update texts
  const brandEl = document.getElementById('p-brand-text');
  if (brandEl) brandEl.textContent = state.content.brandText;
  
  const mainHeadingEl = document.getElementById('p-main-heading');
  if (mainHeadingEl) mainHeadingEl.textContent = state.content.mainHeading;
  
  const subHeadingEl = document.getElementById('p-sub-heading');
  if (subHeadingEl) subHeadingEl.textContent = state.content.subHeading;
  
  const phoneEl = document.getElementById('p-phone-text');
  if (phoneEl) phoneEl.textContent = state.content.phone;
  
  const webEl = document.getElementById('p-web-text');
  if (webEl) webEl.textContent = state.content.web;

  // Update Dynamic Benefits Card
  const benefitsRow = document.getElementById('p-benefits-row');
  if (benefitsRow) {
    benefitsRow.innerHTML = '';
    state.content.points.forEach((pt, i) => {
      if (pt.trim()) {
        const div = document.createElement('div');
        div.className = 'benefit-item';
        
        // Extract emoji at the beginning if present, otherwise default to a relevant emoji
        let emoji = '✨';
        let cleanText = pt;
        const emojiMatch = pt.match(/^([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83C[\uDDE6-\uDDFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD10-\uDDFF]|[\u2011-\u26FF])\s*(.*)$/);
        if (emojiMatch) {
          emoji = emojiMatch[1];
          cleanText = emojiMatch[2];
        } else {
          const defaultIcons = ['🗣️', '🎓', '📋', '💻', '🎯'];
          emoji = defaultIcons[i % defaultIcons.length];
        }
        
        // Shorten text to fit the benefit item
        if (cleanText.length > 18) {
          cleanText = cleanText.substring(0, 16) + '..';
        }
        
        div.innerHTML = `
          <div class="benefit-icon">${emoji}</div>
          <span>${cleanText}</span>
        `;
        benefitsRow.appendChild(div);
      }
    });
  }

  // Update Dynamic Double NO Badges
  const noBadgesContainer = document.getElementById('p-no-badges');
  if (noBadgesContainer) {
    noBadgesContainer.innerHTML = '';
    
    // Split badge text by bullet point • or comma or pipe or slash
    const badges = state.content.badgeText.split(/[•,|]/);
    const colors = ['navy-row', 'orange-row', 'purple-row'];
    let badgeIdx = 0;
    
    badges.forEach((badge) => {
      const trimmed = badge.trim();
      if (!trimmed) return;
      
      const div = document.createElement('div');
      div.className = `no-row ${colors[badgeIdx % colors.length]}`;
      badgeIdx++;
      
      // Parse if it has "NO " prefix (case insensitive)
      if (trimmed.toUpperCase().startsWith('NO ')) {
        const rest = trimmed.substring(3).trim();
        // Split rest into two words if possible for double lines
        const words = rest.split(/\s+/);
        let line1 = words[0] || '';
        let line2 = words.slice(1).join(' ') || '';
        
        div.innerHTML = `
          <span class="huge-no">NO</span>
          <div class="no-desc">
            <span>${line1.toUpperCase()}</span>
            <span>${line2.toUpperCase()}</span>
          </div>
        `;
      } else {
        // Just text description
        div.innerHTML = `
          <div class="no-desc" style="margin-left: 0; padding-left: 0;">
            <span style="font-size: 0.75rem; font-weight: 800;">${trimmed.toUpperCase()}</span>
          </div>
        `;
      }
      noBadgesContainer.appendChild(div);
    });
  }

  // Update Photo Image
  const img = document.getElementById('poster-photo-img');
  const fallback = document.getElementById('poster-photo-fallback');

  if (state.photoUrl) {
    img.src = state.photoUrl;
    img.style.display = 'block';
    fallback.style.display = 'none';
    
    // Apply Positioning Transforms
    img.style.transform = `translate(${state.transform.x}px, ${state.transform.y}px) scale(${state.transform.scale})`;
    
    // Apply Filters & Glows
    const glowStr = state.filters.glow > 0 ? `drop-shadow(0 0 ${state.filters.glow}px ${state.filters.glowColor})` : '';
    img.style.filter = `brightness(${state.filters.brightness}%) contrast(${state.filters.contrast}%) saturate(${state.filters.saturation}%) ${glowStr}`;
    
    // Apply Feather mask using CSS Gradient Mask
    const featherVal = state.filters.feather;
    if (featherVal > 0) {
      img.style.webkitMaskImage = `linear-gradient(to bottom, black calc(100% - ${featherVal}px), transparent 100%)`;
      img.style.maskImage = `linear-gradient(to bottom, black calc(100% - ${featherVal}px), transparent 100%)`;
    } else {
      img.style.webkitMaskImage = 'none';
      img.style.maskImage = 'none';
    }
  } else {
    img.style.display = 'none';
    fallback.style.display = 'flex';
  }
}

// Setup Canvas Animations & Visualizers
let visualizerCanvas = null;
let visualizerCtx = null;
let particlesCanvas = null;
let particlesCtx = null;
let particles = [];

function setupCanvasRenderers() {
  visualizerCanvas = document.getElementById('visualizer-canvas');
  visualizerCtx = visualizerCanvas.getContext('2d');
  particlesCanvas = document.getElementById('particles-canvas');
  particlesCtx = particlesCanvas.getContext('2d');

  // Resize canvas to match display size
  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);

  // Initialize Particles
  for (let i = 0; i < 40; i++) {
    particles.push({
      x: Math.random() * particlesCanvas.width,
      y: Math.random() * particlesCanvas.height,
      radius: Math.random() * 2 + 1,
      speedY: Math.random() * -0.5 - 0.2,
      speedX: Math.random() * 0.4 - 0.2,
      opacity: Math.random() * 0.5 + 0.2
    });
  }

  // Animation Loop
  requestAnimationFrame(renderLoop);
}

function resizeCanvases() {
  const card = document.getElementById('poster-element');
  const w = card.clientWidth;
  const h = card.clientHeight;

  visualizerCanvas.width = w;
  visualizerCanvas.height = h;
  
  particlesCanvas.width = w;
  particlesCanvas.height = h;
}

// Particle Rendering & Beat Reactions
function renderParticles(intensity) {
  particlesCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
  
  particles.forEach(p => {
    // Speed increases on beat drops
    const beatMultiplier = 1 + (intensity * 4);
    p.y += p.speedY * beatMultiplier;
    p.x += p.speedX * beatMultiplier;

    // Reset particles at bottom/sides
    if (p.y < 0) {
      p.y = particlesCanvas.height;
      p.x = Math.random() * particlesCanvas.width;
    }
    if (p.x < 0 || p.x > particlesCanvas.width) {
      p.x = Math.random() * particlesCanvas.width;
    }

    particlesCtx.beginPath();
    particlesCtx.arc(p.x, p.y, p.radius * (1 + (intensity * 0.5)), 0, Math.PI * 2);
    particlesCtx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
    particlesCtx.shadowBlur = intensity > 0.5 ? 10 : 0;
    particlesCtx.shadowColor = state.theme.primary;
    particlesCtx.fill();
  });
}

// Main Render Loop (60fps)
function renderLoop() {
  let intensity = 0;
  
  if (state.audio.isPlaying && analyserNode) {
    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserNode.getByteFrequencyData(dataArray);
    
    // Calculate average bass/mid volume
    let sum = 0;
    const bassLength = Math.floor(bufferLength * 0.2); // First 20% frequencies are bass
    for (let i = 0; i < bassLength; i++) {
      sum += dataArray[i];
    }
    intensity = (sum / bassLength) / 255; // 0.0 to 1.0

    // Set variables for CSS beat reaction
    if (state.audio.beatReactive) {
      document.documentElement.style.setProperty('--beat-scale', `${1 + (intensity * 0.035)}`);
      document.documentElement.style.setProperty('--beat-intensity', `${intensity}`);
      document.getElementById('poster-element').classList.add('pulse');
    } else {
      document.getElementById('poster-element').classList.remove('pulse');
    }

    // Render Audio Visualizer
    renderVisualizer(dataArray, bufferLength, intensity);
  } else {
    document.getElementById('poster-element').classList.remove('pulse');
    visualizerCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
  }

  // Always animate particles
  renderParticles(intensity);

  requestAnimationFrame(renderLoop);
}

// Audio visualizer designs
function renderVisualizer(dataArray, bufferLength, intensity) {
  visualizerCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
  
  const w = visualizerCanvas.width;
  const h = visualizerCanvas.height;
  const style = state.audio.visualizerStyle;

  if (style === 'off') return;

  if (style === 'bars') {
    // Retro Equalizer Bars
    const barWidth = (w / (bufferLength * 0.6)) - 2;
    let barHeight;
    let x = 0;

    for(let i = 0; i < bufferLength * 0.6; i++) {
      barHeight = (dataArray[i] / 255) * 120;
      
      // Gradient fill
      const grad = visualizerCtx.createLinearGradient(0, h - barHeight, 0, h);
      grad.addColorStop(0, state.theme.primary);
      grad.addColorStop(1, 'transparent');
      
      visualizerCtx.fillStyle = grad;
      visualizerCtx.fillRect(x, h - barHeight, barWidth, barHeight);

      x += barWidth + 2;
    }
  } 
  else if (style === 'circle') {
    // Radial visualizer orbiting the middle
    const centerX = w / 2;
    const centerY = h / 2;
    const baseRadius = 140 + (intensity * 20);
    const numPoints = 80;

    visualizerCtx.beginPath();
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const dataIndex = Math.floor((i / numPoints) * (bufferLength * 0.5));
      const value = dataArray[dataIndex] / 255;
      const radius = baseRadius + (value * 35);
      
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      if (i === 0) {
        visualizerCtx.moveTo(x, y);
      } else {
        visualizerCtx.lineTo(x, y);
      }
    }
    visualizerCtx.closePath();
    visualizerCtx.strokeStyle = state.theme.primary;
    visualizerCtx.lineWidth = 3 + (intensity * 2);
    visualizerCtx.shadowBlur = 15;
    visualizerCtx.shadowColor = state.theme.primary;
    visualizerCtx.stroke();
    visualizerCtx.shadowBlur = 0; // reset
  } 
  else if (style === 'wave') {
    // Waveform ribbon across the center
    visualizerCtx.beginPath();
    visualizerCtx.lineWidth = 3;
    visualizerCtx.strokeStyle = `rgba(${hexToRgb(state.theme.primary)}, 0.8)`;
    
    const sliceWidth = w / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0;
      // Center vertical wave y
      const y = (v * h / 2.3) - 20;

      if (i === 0) {
        visualizerCtx.moveTo(x, y);
      } else {
        // Curve fit
        const nextX = x + sliceWidth;
        const nextY = (((dataArray[i+1] || 128) / 128.0) * h / 2.3) - 20;
        visualizerCtx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
      }
      x += sliceWidth;
    }
    visualizerCtx.stroke();
  }
}

// Utility: Hex to RGB string helper
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? 
    `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` 
    : '0, 210, 255';
}

// ==================================================
// FILE EXPORTERS (PNG & WEBM RECORDING)              //
// ==================================================

// Export PNG Image (Using high-quality Canvas rebuild)
function exportPNG() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; // High resolution size
  canvas.height = 1800;
  const ctx = canvas.getContext('2d');

  // Background
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#030712');
  grad.addColorStop(0.5, '#060d1f');
  grad.addColorStop(1, '#02040a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Background Glows
  const radialGlow = ctx.createRadialGradient(200, 200, 0, 200, 200, 600);
  radialGlow.addColorStop(0, `rgba(${hexToRgb(state.theme.primary)}, 0.15)`);
  radialGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = radialGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Load image on canvas
  const drawAndDownload = () => {
    // Border Outline glow box
    ctx.lineWidth = 10;
    const borderGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    borderGrad.addColorStop(0, state.theme.primary);
    borderGrad.addColorStop(0.5, state.theme.secondary);
    borderGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = borderGrad;
    ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);

    // Main text content
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 85px "Outfit", sans-serif';
    ctx.textBaseline = 'top';
    wrapText(ctx, state.content.mainHeading.toUpperCase(), 80, 480, 800, 100);

    // Sub heading
    ctx.fillStyle = state.theme.secondary;
    ctx.font = '900 65px "Outfit", sans-serif';
    ctx.fillText(state.content.subHeading.toUpperCase(), 80, 780);

    // Draw Points
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 38px "Inter", sans-serif';
    let py = 900;
    const icons = ['🚀', '💻', '🗣️', '📈'];
    state.content.points.forEach((pt, idx) => {
      if (pt.trim()) {
        // Draw left boundary bar
        ctx.fillStyle = state.theme.primary;
        ctx.fillRect(80, py + 5, 8, 38);
        ctx.fillStyle = '#ffffff';
        
        ctx.fillText(`${icons[idx]}  ${pt}`, 110, py);
        py += 75;
      }
    });

    // Branding Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 45px "Outfit", sans-serif';
    ctx.fillText(state.content.brandText, 80, 80);

    // Branding logo circle marker
    ctx.fillStyle = state.theme.primary;
    ctx.beginPath();
    ctx.arc(80 + ctx.measureText(state.content.brandText).width + 30, 105, 15, 0, Math.PI * 2);
    ctx.fill();

    // Top badge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(canvas.width - 420, 80, 340, 50);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(canvas.width - 420, 80, 340, 50);
    ctx.fillStyle = '#9ca3af';
    ctx.font = '700 20px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AI & FUTURE TECHNOLOGY', canvas.width - 250, 93);
    ctx.textAlign = 'left'; // reset

    // Badge Strip
    ctx.fillStyle = state.theme.secondary;
    ctx.fillRect(0, 400, canvas.width, 55);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.content.badgeText.toUpperCase(), canvas.width / 2, 415);
    ctx.textAlign = 'left'; // reset

    // Footer panel
    ctx.fillStyle = 'rgba(5, 8, 18, 0.95)';
    ctx.fillRect(80, canvas.height - 180, canvas.width - 160, 110);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.strokeRect(80, canvas.height - 180, canvas.width - 160, 110);

    // Footer items
    ctx.fillStyle = '#9ca3af';
    ctx.font = '700 18px "Inter", sans-serif';
    ctx.fillText('CALL / WHATSAPP NOW', 120, canvas.height - 165);
    ctx.fillStyle = state.theme.secondary;
    ctx.font = '800 32px "Outfit", sans-serif';
    ctx.fillText(state.content.phone, 120, canvas.height - 140);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '700 18px "Inter", sans-serif';
    ctx.fillText('VISIT OUR WEBSITE', canvas.width - 450, canvas.height - 165);
    ctx.fillStyle = state.theme.primary;
    ctx.font = '800 32px "Outfit", sans-serif';
    ctx.fillText(state.content.web, canvas.width - 450, canvas.height - 140);

    // Trigger download
    const link = document.createElement('a');
    link.download = `${state.content.brandText.replace(/\s+/g, '_')}_Poster.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  // Draw photo inside canvas
  if (state.photoUrl) {
    const pimg = new Image();
    pimg.crossOrigin = 'anonymous';
    pimg.onload = () => {
      // Draw subject photo (positioned and scaled)
      const scale = state.transform.scale;
      // Map small canvas coords (450x675) to big canvas (1200x1800) -> 2.66x multiplier
      const scaleMultiplier = 2.666;
      
      const width = pimg.width * scale * 0.45 * scaleMultiplier;
      const height = pimg.height * scale * 0.45 * scaleMultiplier;
      
      const x = canvas.width - width + (state.transform.x * scaleMultiplier);
      const y = canvas.height - height + (state.transform.y * scaleMultiplier);

      ctx.save();
      // Apply filters on context
      ctx.filter = `brightness(${state.filters.brightness}%) contrast(${state.filters.contrast}%) saturate(${state.filters.saturation}%)`;
      
      // Draw photo
      ctx.drawImage(pimg, x, y, width, height);
      ctx.restore();
      
      drawAndDownload();
    };
    pimg.src = state.photoUrl;
  } else {
    drawAndDownload();
  }
}

// Text Wrap Helper
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

// Record 10s WebM Video (With Audio synced)
function startRecordingVideo() {
  initAudio();
  
  if (state.audio.isPlaying) {
    stopSequencer();
  }

  const recordingProgress = document.getElementById('recording-progress');
  const recordBtn = document.getElementById('btn-export-video');
  const recTimeEl = document.getElementById('rec-time');
  
  recordBtn.disabled = true;
  recordingProgress.classList.remove('hidden');

  // Start sequencer music
  startSequencer(state.audio.track);

  // Setup Streams
  const canvasStream = visualizerCanvas.captureStream(30); // 30 fps capture
  const audioStream = audioDestination.stream;

  // Merge streams
  const combinedStream = new MediaStream();
  canvasStream.getVideoTracks().forEach(track => combinedStream.addTrack(track));
  audioStream.getAudioTracks().forEach(track => combinedStream.addTrack(track));

  // Initialize MediaRecorder
  let recordedChunks = [];
  const options = { mimeType: 'video/webm;codecs=vp9,opus' };
  
  let mediaRecorder;
  try {
    mediaRecorder = new MediaRecorder(combinedStream, options);
  } catch (e) {
    // Fallback if VP9 not supported
    mediaRecorder = new MediaRecorder(combinedStream);
  }

  mediaRecorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      recordedChunks.push(event.data);
    }
  };

  mediaRecorder.onstop = () => {
    // Generate WebM blob
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    
    // Download
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.content.brandText.replace(/\s+/g, '_')}_Beat_Reel.webm`;
    a.click();
    
    // Clean up
    stopSequencer();
    recordBtn.disabled = false;
    recordingProgress.classList.add('hidden');
  };

  // Start recording
  mediaRecorder.start();
  
  // Timer countdown
  let elapsed = 0;
  recTimeEl.textContent = '0s';
  
  const timer = setInterval(() => {
    elapsed++;
    recTimeEl.textContent = `${elapsed}s`;
    if (elapsed >= 10) { // 10-second clip
      clearInterval(timer);
      mediaRecorder.stop();
    }
  }, 1000);
}

// Auto-verify and copy preset assets in the background
async function verifyAndCopyAssets() {
  const assets = [
    { name: 'photo_blazer.png', url: '/public/assets/photo_blazer.png' },
    { name: 'photo_bomber.png', url: '/public/assets/photo_bomber.png' },
    { name: 'reference_poster.jpg', url: '/public/assets/reference_poster.jpg' }
  ];
  
  for (const asset of assets) {
    try {
      // Check if the asset is already saved locally on the server
      const checkRes = await fetch(`/api/check-asset?name=${asset.name}`);
      if (!checkRes.ok) continue;
      const checkData = await checkRes.json();
      if (checkData.exists) {
        console.log(`Asset ${asset.name} already exists locally.`);
        continue;
      }
      
      console.log(`Copying asset ${asset.name} locally...`);
      // Fetch the asset (which the server serves from the brain folder as fallback)
      const res = await fetch(asset.url);
      if (!res.ok) {
        console.warn(`Could not fetch fallback asset ${asset.name}: ${res.statusText}`);
        continue;
      }
      const blob = await res.blob();
      
      // Convert to base64
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const result = reader.result;
        if (typeof result === 'string') {
          const base64data = result.split(',')[1];
          // Send POST to server to save it locally
          const saveRes = await fetch('/api/save-asset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: asset.name, base64Data: base64data })
          });
          if (saveRes.ok) {
            console.log(`Successfully saved ${asset.name} locally!`);
          } else {
            console.error(`Failed to save ${asset.name} locally:`, saveRes.statusText);
          }
        }
      };
    } catch (err) {
      console.error(`Failed to verify/copy asset ${asset.name}:`, err);
    }
  }
}
