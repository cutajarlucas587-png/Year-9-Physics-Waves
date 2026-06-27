// ===== STATE =====
let currentView = 'home';
let completedTopics = JSON.parse(localStorage.getItem('waves_completed') || '[]');
let currentFlashcard = 0;
let flashcardsOrder = [];
let waveAnimFrame;
let transAnimFrame;
let longAnimFrame;

// ===== THEME =====
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('waves_theme', isDark ? 'light' : 'dark');
  document.querySelector('.sun-icon').style.display = isDark ? 'block' : 'none';
  document.querySelector('.moon-icon').style.display = isDark ? 'none' : 'block';
}

(function initTheme() {
  const saved = localStorage.getItem('waves_theme');
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.querySelector('.sun-icon').style.display = 'none';
    document.querySelector('.moon-icon').style.display = 'block';
  }
})();

// ===== VIEW SWITCHING =====
function showView(view) {
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('view-' + view);
  if (el) {
    el.classList.add('active');
    currentView = view;
  }
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const labels = { home:'Home', learn:'Learn', calculator:'Calculator', flashcards:'Flashcards', practice:'Practice', mocktest:'Mock Test', revision:'Quick Revision' };
  document.querySelectorAll('.nav-link').forEach(l => {
    if (l.textContent === labels[view]) l.classList.add('active');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (view === 'learn') initWaveDiagrams();
  if (view === 'flashcards') initFlashcards();
}

// ===== SECTIONS (ACCORDION) =====
function toggleSection(header) {
  const section = header.parentElement;
  const wasOpen = section.classList.contains('open');
  section.classList.toggle('open');
  if (!wasOpen) {
    setTimeout(() => {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    if (section.id === 'sec-wave-properties') initWaveDiagrams();
    if (section.id === 'sec-types-waves') initTypeAnimations();
  }
}

function openSection(id) {
  setTimeout(() => {
    const section = document.getElementById(id);
    if (section && !section.classList.contains('open')) {
      section.classList.add('open');
      setTimeout(() => section.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
      if (id === 'sec-wave-properties') initWaveDiagrams();
      if (id === 'sec-types-waves') initTypeAnimations();
    }
  }, 100);
}

// ===== PROGRESS =====
function markComplete(topic) {
  if (!completedTopics.includes(topic)) {
    completedTopics.push(topic);
    localStorage.setItem('waves_completed', JSON.stringify(completedTopics));
  }
  updateProgress();
}

function updateProgress() {
  const total = 8;
  const pct = (completedTopics.length / total) * 100;
  document.getElementById('globalProgress').style.width = pct + '%';
  completedTopics.forEach(t => {
    const badge = document.querySelector(`[data-badge="${t}"]`);
    if (badge) badge.classList.add('done');
    const prog = document.querySelector(`[data-topic="${t}"]`);
    if (prog) prog.style.width = '100%';
  });
}
updateProgress();

// ===== SEARCH =====
const searchIndex = [
  { text: 'What Are Waves', section: 'learn', action: () => { showView('learn'); openSection('sec-what-are-waves'); }, icon: '🌊', category: 'Topic' },
  { text: 'Wave definition', section: 'learn', action: () => { showView('learn'); openSection('sec-what-are-waves'); }, icon: '🌊', category: 'Definition' },
  { text: 'Energy transfer', section: 'learn', action: () => { showView('learn'); openSection('sec-what-are-waves'); }, icon: '🌊', category: 'Concept' },
  { text: 'Medium', section: 'learn', action: () => { showView('learn'); openSection('sec-what-are-waves'); }, icon: '🌊', category: 'Concept' },
  { text: 'Wave Properties', section: 'learn', action: () => { showView('learn'); openSection('sec-wave-properties'); }, icon: '📈', category: 'Topic' },
  { text: 'Amplitude', section: 'learn', action: () => { showView('learn'); openSection('sec-wave-properties'); }, icon: '📈', category: 'Property' },
  { text: 'Wavelength', section: 'learn', action: () => { showView('learn'); openSection('sec-wave-properties'); }, icon: '📈', category: 'Property' },
  { text: 'Frequency', section: 'learn', action: () => { showView('learn'); openSection('sec-wave-properties'); }, icon: '📈', category: 'Property' },
  { text: 'Period', section: 'learn', action: () => { showView('learn'); openSection('sec-wave-properties'); }, icon: '📈', category: 'Property' },
  { text: 'Wave speed', section: 'learn', action: () => { showView('learn'); openSection('sec-wave-properties'); }, icon: '📈', category: 'Property' },
  { text: 'v = f × λ', section: 'calculator', action: () => showView('calculator'), icon: '⚡', category: 'Formula' },
  { text: 'T = 1/f', section: 'calculator', action: () => showView('calculator'), icon: '⚡', category: 'Formula' },
  { text: 'Types of Waves', section: 'learn', action: () => { showView('learn'); openSection('sec-types-waves'); }, icon: '↕️', category: 'Topic' },
  { text: 'Transverse waves', section: 'learn', action: () => { showView('learn'); openSection('sec-types-waves'); }, icon: '↕️', category: 'Type' },
  { text: 'Longitudinal waves', section: 'learn', action: () => { showView('learn'); openSection('sec-types-waves'); }, icon: '↕️', category: 'Type' },
  { text: 'Sound Waves', section: 'learn', action: () => { showView('learn'); openSection('sec-sound'); }, icon: '🔊', category: 'Topic' },
  { text: 'Pitch', section: 'learn', action: () => { showView('learn'); openSection('sec-sound'); }, icon: '🔊', category: 'Concept' },
  { text: 'Volume loudness', section: 'learn', action: () => { showView('learn'); openSection('sec-sound'); }, icon: '🔊', category: 'Concept' },
  { text: 'Echoes', section: 'learn', action: () => { showView('learn'); openSection('sec-sound'); }, icon: '🔊', category: 'Concept' },
  { text: 'Ultrasound', section: 'learn', action: () => { showView('learn'); openSection('sec-sound'); }, icon: '🔊', category: 'Concept' },
  { text: 'Compression rarefaction', section: 'learn', action: () => { showView('learn'); openSection('sec-sound'); }, icon: '🔊', category: 'Concept' },
  { text: 'Light Waves', section: 'learn', action: () => { showView('learn'); openSection('sec-light'); }, icon: '💡', category: 'Topic' },
  { text: 'Reflection', section: 'learn', action: () => { showView('learn'); openSection('sec-light'); }, icon: '💡', category: 'Concept' },
  { text: 'Refraction', section: 'learn', action: () => { showView('learn'); openSection('sec-light'); }, icon: '💡', category: 'Concept' },
  { text: 'Absorption', section: 'learn', action: () => { showView('learn'); openSection('sec-light'); }, icon: '💡', category: 'Concept' },
  { text: 'Electromagnetic Spectrum', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'Topic' },
  { text: 'Radio waves', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'Microwaves', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'Infrared', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'Visible light spectrum', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'Ultraviolet UV', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'X-rays', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'Gamma rays', section: 'learn', action: () => { showView('learn'); openSection('sec-em-spectrum'); }, icon: '🌈', category: 'EM Wave' },
  { text: 'Wave Calculator', section: 'calculator', action: () => showView('calculator'), icon: '⚡', category: 'Tool' },
  { text: 'Flashcards', section: 'flashcards', action: () => showView('flashcards'), icon: '🧠', category: 'Tool' },
  { text: 'Practice Questions', section: 'practice', action: () => showView('practice'), icon: '📝', category: 'Tool' },
  { text: 'Mock Test', section: 'mocktest', action: () => showView('mocktest'), icon: '🏆', category: 'Tool' },
  { text: 'Quick Revision', section: 'revision', action: () => showView('revision'), icon: '⚡', category: 'Tool' },
  { text: 'Common Mistakes', section: 'learn', action: () => { showView('learn'); openSection('sec-mistakes'); }, icon: '❌', category: 'Topic' },
];

function toggleSearch() {
  const overlay = document.getElementById('searchOverlay');
  overlay.classList.toggle('active');
  if (overlay.classList.contains('active')) {
    setTimeout(() => document.getElementById('searchInput').focus(), 300);
  } else {
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').innerHTML = '';
  }
}

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); toggleSearch(); }
  if (e.key === 'Escape') {
    const overlay = document.getElementById('searchOverlay');
    if (overlay.classList.contains('active')) toggleSearch();
  }
});

function handleSearch(query) {
  const results = document.getElementById('searchResults');
  if (!query.trim()) { results.innerHTML = ''; return; }
  const q = query.toLowerCase();
  const matches = searchIndex.filter(item =>
    item.text.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
  ).slice(0, 8);

  results.innerHTML = matches.map(m =>
    `<div class="search-result-item" onclick="(${m.action.toString()})(); toggleSearch();">
      <span class="sr-icon">${m.icon}</span>
      <div><div class="sr-text">${m.text}</div><div class="sr-section">${m.category}</div></div>
    </div>`
  ).join('') || '<div style="padding:20px;text-align:center;color:var(--text-tertiary);font-size:0.9rem;">No results found</div>';
}

// ===== HERO WAVE ANIMATION =====
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  function resize() {
    w = canvas.width = canvas.offsetWidth * 2;
    h = canvas.height = canvas.offsetHeight * 2;
    ctx.scale(1, 1);
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, w, h);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.15 - i * 0.03;
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 2) {
        const y = h / 2 + Math.sin((x / (150 + i * 40)) + t + i * 0.8) * (60 + i * 20) + Math.sin((x / (80 + i * 30)) + t * 1.3 + i) * (30 + i * 10);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    t += 0.015;
    requestAnimationFrame(draw);
  }
  draw();
}
initHeroCanvas();

// ===== INTERACTIVE WAVE DIAGRAM =====
function initWaveDiagrams() {
  const canvas = document.getElementById('waveCanvas');
  if (!canvas || !canvas.offsetParent) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth * 2;
  canvas.height = 400;
  let t = 0;
  if (waveAnimFrame) cancelAnimationFrame(waveAnimFrame);

  function draw() {
    const amp = parseInt(document.getElementById('ampSlider').value);
    const wl = parseInt(document.getElementById('wlSlider').value);
    const speed = parseInt(document.getElementById('speedSlider').value);
    document.getElementById('ampVal').textContent = amp;
    document.getElementById('wlVal').textContent = wl;
    document.getElementById('speedVal').textContent = speed;

    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    const textSec = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();

    // Rest line
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = textSec;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Wave
    ctx.beginPath();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    for (let x = 0; x < w; x += 2) {
      const y = h / 2 + Math.sin((x / (wl * 1.5)) * Math.PI * 2 - t * speed * 0.05) * (amp * 2);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Labels
    ctx.font = '22px system-ui';
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.7;

    // Amplitude arrow
    const labelX = wl * 1.5 * 0.25;
    const peakY = h / 2 - amp * 2;
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#FF9F0A';
    ctx.lineWidth = 2;
    ctx.moveTo(labelX, h / 2);
    ctx.lineTo(labelX, peakY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#FF9F0A';
    ctx.fillText('Amplitude', labelX + 10, h / 2 - amp + 6);

    // Wavelength arrow
    const wlStartX = 40;
    const wlEndX = wlStartX + wl * 1.5;
    const arrowY = h / 2 + amp * 2 + 30;
    ctx.beginPath();
    ctx.strokeStyle = '#30D158';
    ctx.lineWidth = 2;
    ctx.moveTo(wlStartX, arrowY);
    ctx.lineTo(wlEndX, arrowY);
    ctx.stroke();
    ctx.fillStyle = '#30D158';
    ctx.fillText('λ (wavelength)', (wlStartX + wlEndX) / 2 - 50, arrowY + 26);

    ctx.globalAlpha = 1;
    t += 1;
    waveAnimFrame = requestAnimationFrame(draw);
  }
  draw();
}

function updateWaveDiagram() {
  // values are read inside the draw loop
}

// ===== TRANSVERSE & LONGITUDINAL ANIMATIONS =====
function initTypeAnimations() {
  initTransverseAnim();
  initLongitudinalAnim();
}

function initTransverseAnim() {
  const canvas = document.getElementById('transverseCanvas');
  if (!canvas || !canvas.offsetParent) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth * 2;
  canvas.height = 400;
  let t = 0;
  if (transAnimFrame) cancelAnimationFrame(transAnimFrame);

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

    // Wave line
    ctx.beginPath();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.3;
    for (let x = 0; x < w; x += 2) {
      const y = h / 2 + Math.sin((x / 120) * Math.PI * 2 - t * 0.04) * 60;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Particles
    for (let i = 0; i < 20; i++) {
      const px = (i / 20) * w + 20;
      const py = h / 2 + Math.sin((px / 120) * Math.PI * 2 - t * 0.04) * 60;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }

    // Direction arrow
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
    ctx.font = '20px system-ui';
    ctx.fillText('Wave direction →', w - 260, 36);

    t++;
    transAnimFrame = requestAnimationFrame(draw);
  }
  draw();
}

function initLongitudinalAnim() {
  const canvas = document.getElementById('longitudinalCanvas');
  if (!canvas || !canvas.offsetParent) return;
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth * 2;
  canvas.height = 400;
  let t = 0;
  if (longAnimFrame) cancelAnimationFrame(longAnimFrame);

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

    const numParticles = 30;
    const spacing = w / (numParticles + 2);
    for (let i = 0; i < numParticles; i++) {
      const baseX = spacing * (i + 1);
      const displacement = Math.sin((i / numParticles) * Math.PI * 4 - t * 0.04) * 20;
      const px = baseX + displacement;
      const size = 7 + Math.cos((i / numParticles) * Math.PI * 4 - t * 0.04) * 3;
      ctx.beginPath();
      ctx.arc(px, h / 2, size, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.5 + Math.cos((i / numParticles) * Math.PI * 4 - t * 0.04) * 0.4;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
    ctx.font = '18px system-ui';
    ctx.fillText('← Compression →', w * 0.15, h / 2 - 60);
    ctx.fillText('← Rarefaction →', w * 0.55, h / 2 - 60);
    ctx.fillText('Wave direction →', w - 260, 36);

    t++;
    longAnimFrame = requestAnimationFrame(draw);
  }
  draw();
}

// ===== EM SPECTRUM =====
function showEM(type) {
  document.querySelectorAll('.em-detail-card').forEach(c => c.classList.remove('active'));
  const card = document.getElementById('em-' + type);
  if (card) card.classList.add('active');
}

// ===== CALCULATOR =====
function switchCalc(type) {
  document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.calc-body').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('calc-' + type).classList.add('active');
}

function calculate(type) {
  let result;
  if (type === 'speed') {
    const f = parseFloat(document.getElementById('cs-freq').value);
    const wl = parseFloat(document.getElementById('cs-wl').value);
    if (isNaN(f) || isNaN(wl)) return;
    const v = f * wl;
    result = document.getElementById('cr-speed');
    result.innerHTML = `
      <div class="cr-answer">v = ${v} m/s</div>
      <div class="cr-steps">
        <div class="step">Formula: v = f × λ</div>
        <div class="step">v = ${f} Hz × ${wl} m</div>
        <div class="step"><strong>v = ${v} m/s</strong></div>
      </div>`;
  } else if (type === 'freq') {
    const v = parseFloat(document.getElementById('cf-speed').value);
    const wl = parseFloat(document.getElementById('cf-wl').value);
    if (isNaN(v) || isNaN(wl) || wl === 0) return;
    const f = v / wl;
    result = document.getElementById('cr-freq');
    result.innerHTML = `
      <div class="cr-answer">f = ${parseFloat(f.toFixed(4))} Hz</div>
      <div class="cr-steps">
        <div class="step">Formula: f = v / λ</div>
        <div class="step">f = ${v} m/s ÷ ${wl} m</div>
        <div class="step"><strong>f = ${parseFloat(f.toFixed(4))} Hz</strong></div>
      </div>`;
  } else if (type === 'wl') {
    const v = parseFloat(document.getElementById('cw-speed').value);
    const f = parseFloat(document.getElementById('cw-freq').value);
    if (isNaN(v) || isNaN(f) || f === 0) return;
    const wl = v / f;
    result = document.getElementById('cr-wl');
    result.innerHTML = `
      <div class="cr-answer">λ = ${parseFloat(wl.toFixed(4))} m</div>
      <div class="cr-steps">
        <div class="step">Formula: λ = v / f</div>
        <div class="step">λ = ${v} m/s ÷ ${f} Hz</div>
        <div class="step"><strong>λ = ${parseFloat(wl.toFixed(4))} m</strong></div>
      </div>`;
  } else if (type === 'period') {
    const f = parseFloat(document.getElementById('cp-freq').value);
    if (isNaN(f) || f === 0) return;
    const T = 1 / f;
    result = document.getElementById('cr-period');
    result.innerHTML = `
      <div class="cr-answer">T = ${parseFloat(T.toFixed(6))} s</div>
      <div class="cr-steps">
        <div class="step">Formula: T = 1 / f</div>
        <div class="step">T = 1 / ${f} Hz</div>
        <div class="step"><strong>T = ${parseFloat(T.toFixed(6))} s</strong></div>
      </div>`;
  }
  if (result) result.classList.add('show');
  markComplete('calculations');
}

// ===== QUIZZES =====
function selectQuiz(option) {
  const quiz = option.closest('.mini-quiz');
  if (quiz.dataset.answered) return;
  quiz.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
  option.classList.add('selected');
}

function checkQuiz(btn) {
  const quiz = btn.closest('.mini-quiz');
  if (quiz.dataset.answered) return;
  const selected = quiz.querySelector('.quiz-option.selected');
  if (!selected) return;

  quiz.dataset.answered = 'true';
  const isCorrect = selected.dataset.correct === 'true';
  const feedback = quiz.querySelector('.quiz-feedback');

  quiz.querySelectorAll('.quiz-option').forEach(o => {
    if (o.dataset.correct === 'true') o.classList.add('correct');
    if (o === selected && !isCorrect) o.classList.add('wrong');
  });

  feedback.classList.add('show');
  if (isCorrect) {
    feedback.classList.add('correct-fb');
    feedback.textContent = 'Correct! Well done.';
  } else {
    feedback.classList.add('wrong-fb');
    const correctOption = quiz.querySelector('[data-correct="true"]');
    feedback.textContent = 'Not quite. The correct answer is: ' + correctOption.textContent.trim().substring(1).trim();
  }
  btn.style.display = 'none';
}

// ===== FLASHCARDS =====
const flashcardsData = [
  { term: 'Wave', def: 'A disturbance that transfers energy from one place to another without transferring matter.', cat: 'Definition' },
  { term: 'Amplitude', def: 'The maximum displacement of a point on a wave from its rest (equilibrium) position. Measured in metres (m).', cat: 'Definition' },
  { term: 'Wavelength (λ)', def: 'The distance between two identical consecutive points on a wave, e.g. crest to crest. Measured in metres (m).', cat: 'Definition' },
  { term: 'Frequency (f)', def: 'The number of complete waves passing a fixed point per second. Measured in hertz (Hz).', cat: 'Definition' },
  { term: 'Period (T)', def: 'The time taken for one complete wave to pass a fixed point. Measured in seconds (s). T = 1/f.', cat: 'Definition' },
  { term: 'Wave Speed (v)', def: 'How fast the wave pattern travels through a medium. v = f × λ. Measured in m/s.', cat: 'Definition' },
  { term: 'Transverse Wave', def: 'A wave where particles vibrate perpendicular (at right angles) to the direction of wave travel. E.g. light, rope waves.', cat: 'Definition' },
  { term: 'Longitudinal Wave', def: 'A wave where particles vibrate parallel to the direction of wave travel. E.g. sound waves.', cat: 'Definition' },
  { term: 'Compression', def: 'A region in a longitudinal wave where particles are pushed close together (high pressure).', cat: 'Definition' },
  { term: 'Rarefaction', def: 'A region in a longitudinal wave where particles are spread apart (low pressure).', cat: 'Definition' },
  { term: 'v = f × λ', def: 'The wave equation. Speed (m/s) = frequency (Hz) × wavelength (m).', cat: 'Formula' },
  { term: 'T = 1 / f', def: 'Period (s) = 1 divided by frequency (Hz). They are reciprocals.', cat: 'Formula' },
  { term: 'Ultrasound', def: 'Sound above 20,000 Hz. Used for medical imaging, sonar, industrial testing, and cleaning.', cat: 'Key Fact' },
  { term: 'Speed of Sound in Air', def: 'Approximately 340 m/s at room temperature.', cat: 'Key Fact' },
  { term: 'Speed of Light', def: '3 × 10⁸ m/s (300,000,000 m/s) in a vacuum.', cat: 'Key Fact' },
  { term: 'Law of Reflection', def: 'The angle of incidence equals the angle of reflection. Both measured from the normal.', cat: 'Key Fact' },
  { term: 'Refraction', def: 'The bending of a wave when it changes speed as it passes from one medium to another.', cat: 'Definition' },
  { term: 'EM Spectrum Order', def: 'Radio → Microwaves → Infrared → Visible → UV → X-rays → Gamma. Wavelength decreases, frequency increases.', cat: 'Key Fact' },
  { term: 'Pitch', def: 'How high or low a sound seems. Determined by frequency — higher frequency = higher pitch.', cat: 'Exam Keyword' },
  { term: 'Loudness', def: 'How loud or quiet a sound is. Determined by amplitude — larger amplitude = louder sound.', cat: 'Exam Keyword' },
];

function initFlashcards() {
  flashcardsOrder = flashcardsData.map((_, i) => i);
  currentFlashcard = 0;
  showFlashcard();
}

function showFlashcard() {
  const card = flashcardsData[flashcardsOrder[currentFlashcard]];
  document.getElementById('fcTerm').textContent = card.term;
  document.getElementById('fcDef').textContent = card.def;
  document.getElementById('fcCounter').textContent = `Card ${currentFlashcard + 1} of ${flashcardsOrder.length}`;
  const fc = document.getElementById('flashcard');
  fc.classList.remove('flipped');
}

function flipFlashcard() {
  document.getElementById('flashcard').classList.toggle('flipped');
}

function nextFlashcard() {
  currentFlashcard = (currentFlashcard + 1) % flashcardsOrder.length;
  showFlashcard();
}

function prevFlashcard() {
  currentFlashcard = (currentFlashcard - 1 + flashcardsOrder.length) % flashcardsOrder.length;
  showFlashcard();
}

function shuffleFlashcards() {
  for (let i = flashcardsOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [flashcardsOrder[i], flashcardsOrder[j]] = [flashcardsOrder[j], flashcardsOrder[i]];
  }
  currentFlashcard = 0;
  showFlashcard();
}

function resetFlashcards() {
  flashcardsOrder = flashcardsData.map((_, i) => i);
  currentFlashcard = 0;
  showFlashcard();
}

// ===== PRACTICE TABS =====
function switchPracticeTab(tab) {
  document.querySelectorAll('.practice-tab').forEach(t => t.style.display = 'none');
  document.getElementById('practice-' + tab).style.display = 'block';
  document.querySelectorAll('#view-practice .tab-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
}

function revealAnswer(btn) {
  const block = btn.closest('.question-block');
  const reveal = block.querySelector('.answer-reveal');
  reveal.classList.add('show');
  btn.style.display = 'none';
}

// ===== MOCK TEST =====
function submitMockTest() {
  const quizzes = document.querySelectorAll('#mockTestQuestions .mini-quiz');
  let score = 0;
  let total = quizzes.length;

  quizzes.forEach(quiz => {
    quiz.dataset.answered = 'true';
    const selected = quiz.querySelector('.quiz-option.selected');
    quiz.querySelectorAll('.quiz-option').forEach(o => {
      if (o.dataset.correct === 'true') o.classList.add('correct');
      if (o === selected && o.dataset.correct !== 'true') o.classList.add('wrong');
    });
    if (selected && selected.dataset.correct === 'true') score++;
    const feedback = quiz.querySelector('.quiz-feedback');
    if (selected) {
      feedback.classList.add('show');
      if (selected.dataset.correct === 'true') {
        feedback.classList.add('correct-fb');
        feedback.textContent = 'Correct!';
      } else {
        feedback.classList.add('wrong-fb');
        const correct = quiz.querySelector('[data-correct="true"]');
        feedback.textContent = 'Incorrect. Answer: ' + correct.textContent.trim().substring(1).trim();
      }
    } else {
      feedback.classList.add('show', 'wrong-fb');
      const correct = quiz.querySelector('[data-correct="true"]');
      feedback.textContent = 'Not answered. Correct answer: ' + correct.textContent.trim().substring(1).trim();
    }
  });

  // Show written answers
  document.querySelectorAll('#mockTestQuestions .question-block .answer-reveal').forEach(r => r.classList.add('show'));
  document.querySelectorAll('#mockTestQuestions .question-block button').forEach(b => b.style.display = 'none');

  const scoreDisplay = document.getElementById('mockScore');
  scoreDisplay.classList.add('show');
  document.getElementById('mockScoreVal').textContent = `${score}/${total}`;

  const pct = (score / total) * 100;
  let msg;
  if (pct === 100) msg = 'Perfect score! You\'ve mastered Waves.';
  else if (pct >= 80) msg = 'Excellent work! Just a few areas to review.';
  else if (pct >= 60) msg = 'Good effort. Review the topics you missed and try again.';
  else if (pct >= 40) msg = 'Keep going. Revisit the Learn sections and try the flashcards.';
  else msg = 'Time to revisit the basics. Start with "What Are Waves?" and work through each section.';
  document.getElementById('mockScoreMsg').textContent = msg;

  document.getElementById('mockSubmitBtn').style.display = 'none';
  scoreDisplay.scrollIntoView({ behavior: 'smooth' });
}

// ===== SCROLL TO TOP =====
window.addEventListener('scroll', () => {
  const btn = document.getElementById('scrollTopBtn');
  if (window.scrollY > 400) btn.classList.add('show');
  else btn.classList.remove('show');
});

// ===== KEYBOARD NAV FOR FLASHCARDS =====
document.addEventListener('keydown', e => {
  if (currentView !== 'flashcards') return;
  if (e.key === 'ArrowRight') nextFlashcard();
  if (e.key === 'ArrowLeft') prevFlashcard();
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flipFlashcard(); }
});

// ===== INIT =====
initFlashcards();
