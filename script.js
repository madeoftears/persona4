gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
    initHeroCanvas();
    initRadar('inaBaRadar', false);
    initRadar('midnightRadar', true);
    initAnimations();
    initTarotCards();
    initWeatherWidget();
    initQuiz();
    initNavigation();
    initClueBoard();
    initMidnightMode();
    initAudio();
    if (window.lucide) lucide.createIcons();
});

/* ============================================================
   WEB AUDIO FX — synthesized menu blips + TV static (no files)
   ============================================================ */
const AudioFX = (() => {
    let ctx = null;
    function ac() {
        if (!ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            ctx = new AC();
        }
        return ctx;
    }
    function resume() {
        const c = ac();
        if (c && c.state === 'suspended') c.resume();
    }
    function tone(freq, dur, type, gain) {
        const c = ac();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const amp = c.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.9, now + dur);
        amp.gain.setValueAtTime(0.0001, now);
        amp.gain.exponentialRampToValueAtTime(gain, now + 0.012);
        amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(amp).connect(c.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }
    function nav() { resume(); tone(720, 0.09, 'square', 0.05); }
    function confirm() {
        resume();
        tone(520, 0.08, 'triangle', 0.06);
        setTimeout(() => tone(880, 0.12, 'triangle', 0.06), 80);
    }
    function tvStatic(dur) {
        resume();
        const c = ac();
        if (!c) return;
        dur = dur || 0.16;
        const len = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = c.createBufferSource();
        src.buffer = buf;
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 900;
        const amp = c.createGain();
        amp.gain.value = 0.1;
        src.connect(hp).connect(amp).connect(c.destination);
        src.start();
    }
    return { nav, confirm, tvStatic, resume };
})();

function initAudio() {
    document.addEventListener('pointerdown', () => AudioFX.resume(), { once: true });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('mouseenter', () => AudioFX.nav());
        link.addEventListener('click', () => AudioFX.tvStatic(0.12));
    });

    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.addEventListener('click', () => AudioFX.confirm());
    });

    document.querySelectorAll('.mode-btn, .persona-btn, .clue-reset').forEach(btn => {
        btn.addEventListener('click', () => AudioFX.nav());
    });

    document.querySelectorAll('.story-card, .tarot-card, .location-card').forEach(card => {
        card.addEventListener('pointerenter', () => AudioFX.nav());
    });
}

/* ============================================================
   HERO CANVAS — old CRT television effect
   ============================================================ */
function initHeroCanvas() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const squares = [];
    const SQ = 130;
    for (let i = 0; i < SQ; i++) {
        squares.push({
            x: Math.random(),
            y: Math.random(),
            size: 6 + Math.random() * 34,
            speed: 0.15 + Math.random() * 0.6,
            drift: (Math.random() - 0.5) * 0.3,
            rot: Math.random() * Math.PI,
            spin: (Math.random() - 0.5) * 0.02,
            alpha: 0.08 + Math.random() * 0.35
        });
    }

    let t = 0;

    function drawSMPTE(y) {
        const colors = ['#0000FF', '#FF00FF', '#00FFFF', '#00FF00', '#FFE600', '#FF0000', '#0D0D10'];
        const barH = 42;
        const w = W / colors.length;
        colors.forEach((c, i) => {
            ctx.fillStyle = c;
            ctx.fillRect(i * w, y, w + 1, barH);
        });
    }

    function drawSilhouette(cx, cy, s) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.fillStyle = 'rgba(13, 13, 16, 0.92)';
        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(0, -150, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-52, -108);
        ctx.lineTo(52, -108);
        ctx.lineTo(70, 30);
        ctx.lineTo(-70, 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-52, -104);
        ctx.quadraticCurveTo(0, -80, 52, -104);
        ctx.lineTo(60, -20);
        ctx.quadraticCurveTo(0, 0, -60, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-60, 24);
        ctx.lineTo(60, 24);
        ctx.lineTo(84, 150);
        ctx.lineTo(24, 150);
        ctx.lineTo(0, 30);
        ctx.lineTo(-24, 150);
        ctx.lineTo(-84, 150);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFE600';
        ctx.beginPath();
        ctx.moveTo(-40, -168);
        ctx.lineTo(40, -168);
        ctx.lineTo(34, -140);
        ctx.lineTo(-34, -140);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0D0D10';
        ctx.fillRect(-34, -166, 68, 14);

        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.lineTo(0, -4);
        ctx.stroke();

        const pulse = 0.6 + 0.4 * Math.sin(t * 3);
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(0, 0, 100, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.25)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.restore();
    }

    function frame() {
        t += 0.016;
        ctx.clearRect(0, 0, W, H);

        const grad = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, Math.max(W, H) * 0.7);
        grad.addColorStop(0, '#1a1a1f');
        grad.addColorStop(1, '#050506');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        squares.forEach(sq => {
            sq.y -= sq.speed * 0.004;
            sq.x += sq.drift * 0.004;
            sq.rot += sq.spin;
            if (sq.y < -0.1) { sq.y = 1.1; sq.x = Math.random(); }
            if (sq.x < -0.1) sq.x = 1.1;
            if (sq.x > 1.1) sq.x = -0.1;

            ctx.save();
            ctx.translate(sq.x * W, sq.y * H);
            ctx.rotate(sq.rot);
            ctx.globalAlpha = sq.alpha;
            ctx.fillStyle = '#FFE600';
            ctx.fillRect(-sq.size / 2, -sq.size / 2, sq.size, sq.size);
            ctx.strokeStyle = 'rgba(255, 230, 0, 0.9)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-sq.size / 2, -sq.size / 2, sq.size, sq.size);
            ctx.restore();
        });
        ctx.globalAlpha = 1;

        const sScale = Math.min(W, H) / 620;
        drawSilhouette(W * 0.5, H * 0.58, sScale);

        drawSMPTE(0);
        drawSMPTE(H - 42);

        const rollY = (t * 90) % (H + 120) - 60;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.fillRect(0, rollY, W, 70);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let y = 0; y < H; y += 4) {
            ctx.fillRect(0, y, W, 2);
        }

        ctx.globalAlpha = 0.5;
        ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.fillRect((Math.random() - 0.5) * 6, 0, W, 3);
        ctx.fillStyle = 'rgba(0, 255, 255, 0.5)';
        ctx.fillRect((Math.random() - 0.5) * 6, 0, W, 3);
        ctx.globalAlpha = 1;

        requestAnimationFrame(frame);
    }
    frame();
}

/* ============================================================
   WEATHER RADAR — animated fog sweep
   ============================================================ */
function initRadar(id, midnight) {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 360;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2, cy = size / 2, R = size / 2 - 6;
    let angle = 0;
    const blips = [];
    for (let i = 0; i < 26; i++) {
        blips.push({
            a: Math.random() * Math.PI * 2,
            r: Math.random() * R * 0.9,
            size: 1.5 + Math.random() * 3
        });
    }

    function frame() {
        angle += midnight ? 0.035 : 0.02;
        ctx.clearRect(0, 0, size, size);

        ctx.fillStyle = midnight ? '#120507' : '#0a0a12';
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = midnight ? 'rgba(255,68,68,0.35)' : 'rgba(255,230,0,0.3)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
            ctx.beginPath();
            ctx.arc(cx, cy, (R / 4) * i, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
            ctx.stroke();
        }

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        if (midnight) {
            grad.addColorStop(0, 'rgba(255,68,68,0.05)');
            grad.addColorStop(1, 'rgba(200,20,20,0.18)');
        } else {
            grad.addColorStop(0, 'rgba(255,230,0,0.04)');
            grad.addColorStop(1, 'rgba(255,200,0,0.12)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        const sweepColor = midnight ? '255, 68, 68' : '255, 230, 0';
        const sweepGrad = ctx.createLinearGradient(
            cx, cy,
            cx + Math.cos(angle) * R,
            cy + Math.sin(angle) * R
        );
        sweepGrad.addColorStop(0, `rgba(${sweepColor}, 0.55)`);
        sweepGrad.addColorStop(1, `rgba(${sweepColor}, 0)`);
        ctx.strokeStyle = sweepGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * R, cy + Math.sin(angle) * R);
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, angle - 0.5, angle);
        ctx.closePath();
        ctx.fillStyle = `rgba(${sweepColor}, 0.12)`;
        ctx.fill();
        ctx.restore();

        blips.forEach(b => {
            const rel = ((angle - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            const glow = Math.max(0, 1 - rel / 1.6);
            const x = cx + Math.cos(b.a) * b.r;
            const y = cy + Math.sin(b.a) * b.r;
            ctx.beginPath();
            ctx.arc(x, y, b.size, 0, Math.PI * 2);
            ctx.fillStyle = midnight
                ? `rgba(255, 60, 60, ${0.15 + glow * 0.85})`
                : `rgba(255, 230, 0, ${0.15 + glow * 0.85})`;
            ctx.fill();
        });

        if (midnight) {
            for (let i = 0; i < 3; i++) {
                const fa = performance.now() * 0.0006 + i * 2.1;
                const fx = cx + Math.cos(fa) * R * (0.3 + i * 0.2);
                const fy = cy + Math.sin(fa * 1.3) * R * (0.3 + i * 0.2);
                const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 80);
                fg.addColorStop(0, 'rgba(180, 180, 190, 0.14)');
                fg.addColorStop(1, 'rgba(180, 180, 190, 0)');
                ctx.fillStyle = fg;
                ctx.beginPath();
                ctx.arc(fx, fy, 80, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.strokeStyle = midnight ? 'rgba(255,68,68,0.7)' : 'rgba(255,230,0,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = midnight ? '#FF4444' : '#FFE600';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText('N', cx - 3, cy - R + 14);
        ctx.fillText('S', cx - 3, cy + R - 6);
        ctx.fillText('E', cx + R - 12, cy + 3);
        ctx.fillText('W', cx - R + 6, cy + 3);

        requestAnimationFrame(frame);
    }

    frame();
}

/* ============================================================
   SCROLL ANIMATIONS
   ============================================================ */
function initAnimations() {
    gsap.from('.hero-logo', {
        duration: 1.4,
        opacity: 0,
        scale: 0.7,
        ease: 'power3.out'
    });

    gsap.from('.hero-tagline', {
        duration: 1,
        opacity: 0,
        y: 30,
        delay: 0.6,
        ease: 'power2.out'
    });

    gsap.utils.toArray('.story-card').forEach(card => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            duration: 0.8,
            opacity: 0,
            y: 50,
            ease: 'power2.out'
        });
    });

    gsap.utils.toArray('.tarot-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none reverse'
            },
            duration: 0.6,
            opacity: 0,
            y: 40,
            rotate: -6,
            delay: (i % 4) * 0.08,
            ease: 'power2.out'
        });
    });

    gsap.utils.toArray('.timeline-item').forEach(item => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            duration: 0.8,
            opacity: 0,
            x: -50,
            ease: 'power2.out'
        });
    });
}

/* ============================================================
   TAROT 3D TILT + PERSONA TOGGLE
   ============================================================ */
function initTarotCards() {
    document.querySelectorAll('.tarot-card').forEach(card => {
        const buttons = card.querySelectorAll('.persona-btn');
        const personaNames = card.querySelectorAll('.persona-name');

        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const form = btn.getAttribute('data-form');
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                personaNames.forEach(name => {
                    name.classList.toggle('active', name.classList.contains(form));
                });
            });
        });

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const rotY = (px - 0.5) * 34;
            const rotX = (0.5 - py) * 34;
            card.style.transform =
                `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(24px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });
}

/* ============================================================
   WEATHER MODE
   ============================================================ */
function initWeatherWidget() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    const displays = document.querySelectorAll('.weather-display');

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.getAttribute('data-mode');
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            displays.forEach(display => {
                display.classList.toggle('active', display.classList.contains(mode));
            });
            if (window.lucide) lucide.createIcons();
        });
    });
}

/* ============================================================
   QUIZ
   ============================================================ */
function initQuiz() {
    const questions = document.querySelectorAll('.quiz-question');
    const result = document.querySelector('.quiz-result');
    const restartBtn = document.querySelector('.quiz-restart');

    const arcanaScores = {
        fool: 0, magician: 0, priestess: 0, chariot: 0,
        emperor: 0, lovers: 0, star: 0, fortune: 0
    };

    const arcanaData = {
        fool: {
            name: 'THE FOOL • Шут', icon: '0',
            desc: 'Ты — воплощение безграничного потенциала и новых начинаний. Подобно Ю Наруками, ты открыт миру, готов принять вызовы судьбы и вести за собой. Твоя сила в способности адаптироваться, объединять людей и находить путь даже в густом тумане неопределённости.'
        },
        magician: {
            name: 'THE MAGICIAN • Маг', icon: 'I',
            desc: 'Ты — воплощение ловкости и креативного подхода. Подобно Ёсукэ, ты умеешь находить нестандартные решения и поддерживать команду. Твоя энергия, смекалка и способность действовать быстро делают тебя незаменимым союзником в любой ситуации.'
        },
        priestess: {
            name: 'THE PRIESTESS • Жрица', icon: 'II',
            desc: 'Ты — воплощение мудрости, спокойствия и внутренней силы. Подобно Юкико, ты обладаешь глубоким пониманием ситуаций и людей. Твоя элегантность и способность сохранять хладнокровие в критические моменты вдохновляют окружающих.'
        },
        chariot: {
            name: 'THE CHARIOT • Колесница', icon: 'VII',
            desc: 'Ты — воплощение энергии, решимости и прямого действия. Подобно Тиэ, ты не боишься бросаться в бой первой, защищая тех, кто тебе дорог. Твоя страсть, упорство и физическая сила — твоё главное оружие против любых Теней.'
        },
        emperor: {
            name: 'THE EMPEROR • Император', icon: 'IV',
            desc: 'Ты — воплощение силы, авторитета и защиты. Подобно Кандзи, за твоей суровой внешностью скрывается верное и чуткое сердце. Ты готов сражаться за справедливость и отстаивать то, во что веришь, несмотря на мнение окружающих.'
        },
        lovers: {
            name: 'THE LOVERS • Влюблённые', icon: 'VI',
            desc: 'Ты — воплощение гармонии, понимания и поддержки. Подобно Рисэ, ты умеешь видеть истинную суть людей и помогать им раскрыть свой потенциал. Твоя эмпатия и способность объединять команду — твоя величайшая сила.'
        },
        star: {
            name: 'THE STAR • Звезда', icon: 'XVII',
            desc: 'Ты — воплощение надежды, чистоты и искренности. Подобно Тедди, ты привносишь свет и позитив даже в самые мрачные ситуации. Твоя открытость миру и желание понять себя делают тебя уникальным и незаменимым.'
        },
        fortune: {
            name: 'THE FORTUNE • Фортуна', icon: 'X',
            desc: 'Ты — воплощение логики, проницательности и поиска истины. Подобно Наото, ты анализируешь каждую деталь и не успокоишься, пока не раскроешь тайну. Твой острый ум и дедуктивные способности — ключ к разгадке самых сложных головоломок.'
        }
    };

    document.querySelectorAll('.quiz-option').forEach(option => {
        option.addEventListener('click', () => {
            const arcana = option.getAttribute('data-arcana');
            const nextQ = option.getAttribute('data-next');
            const isResult = option.getAttribute('data-result');

            if (arcana) arcanaScores[arcana]++;

            if (isResult) {
                showResult();
            } else {
                questions.forEach(q => q.classList.remove('active'));
                document.querySelector(`[data-question="${nextQ}"]`).classList.add('active');
            }
            if (window.lucide) lucide.createIcons();
        });
    });

    function showResult() {
        let maxScore = -1;
        let topArcana = 'fool';
        for (const [arcana, score] of Object.entries(arcanaScores)) {
            if (score > maxScore) { maxScore = score; topArcana = arcana; }
        }
        const data = arcanaData[topArcana];

        questions.forEach(q => q.classList.remove('active'));
        result.classList.add('active');

        document.querySelector('.result-icon').textContent = data.icon;
        document.querySelector('.result-name').textContent = data.name;
        document.querySelector('.result-desc').textContent = data.desc;

        gsap.from('.result-arcana', {
            duration: 0.8, opacity: 0, scale: 0.8, ease: 'back.out(1.7)'
        });
        if (window.lucide) lucide.createIcons();
    }

    restartBtn.addEventListener('click', () => {
        for (const key in arcanaScores) arcanaScores[key] = 0;
        result.classList.remove('active');
        questions.forEach(q => q.classList.remove('active'));
        document.querySelector('[data-question="0"]').classList.add('active');
        if (window.lucide) lucide.createIcons();
    });
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function initNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                const y = target.getBoundingClientRect().top + window.pageYOffset - 90;
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        });
    });
}

/* ============================================================
   CLUE BOARD — draggable evidence + red investigation threads
   ============================================================ */
function initClueBoard() {
    const board = document.getElementById('clueBoard');
    if (!board) return;
    const svg = document.getElementById('clueThreads');
    const cards = Array.from(board.querySelectorAll('.clue-card'));
    const resetBtn = document.getElementById('clueReset');

    const links = [];

    let selected = null;

    function center(card) {
        return {
            x: card.offsetLeft + card.offsetWidth / 2,
            y: card.offsetTop + card.offsetHeight / 2
        };
    }

    function draw() {
        const rect = board.getBoundingClientRect();
        svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
        svg.setAttribute('width', rect.width);
        svg.setAttribute('height', rect.height);
        while (svg.firstChild) svg.removeChild(svg.firstChild);

        links.forEach(pair => {
            const a = board.querySelector(`[data-clue="${pair[0]}"]`);
            const b = board.querySelector(`[data-clue="${pair[1]}"]`);
            if (!a || !b) return;
            const p1 = center(a);
            const p2 = center(b);
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', p1.x);
            line.setAttribute('y1', p1.y);
            line.setAttribute('x2', p2.x);
            line.setAttribute('y2', p2.y);
            line.setAttribute('class', 'clue-line');
            svg.appendChild(line);
        });
    }

    function toggleLink(card) {
        AudioFX.nav();
        if (!selected) {
            selected = card;
            card.classList.add('selected');
            return;
        }
        if (selected === card) {
            selected.classList.remove('selected');
            selected = null;
            return;
        }
        const a = selected.getAttribute('data-clue');
        const b = card.getAttribute('data-clue');
        const exists = links.some(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a));
        if (!exists) {
            links.push([a, b]);
            AudioFX.tvStatic(0.14);
        }
        selected.classList.remove('selected');
        selected = null;
        draw();
    }

    cards.forEach(card => {
        let startX = 0, startY = 0, originX = 0, originY = 0;
        let dragging = false, moved = false;

        card.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            dragging = true;
            moved = false;
            startX = e.clientX;
            startY = e.clientY;
            originX = card.offsetLeft;
            originY = card.offsetTop;
            card.classList.add('dragging');
            if (card.setPointerCapture) card.setPointerCapture(e.pointerId);
        });

        card.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
            const rect = board.getBoundingClientRect();
            let nx = Math.max(0, Math.min(originX + dx, rect.width - card.offsetWidth));
            let ny = Math.max(0, Math.min(originY + dy, rect.height - card.offsetHeight));
            card.style.left = nx + 'px';
            card.style.top = ny + 'px';
            draw();
        });

        card.addEventListener('pointerup', () => {
            if (!dragging) return;
            dragging = false;
            card.classList.remove('dragging');
            if (!moved) toggleLink(card);
        });

        card.addEventListener('pointercancel', () => {
            dragging = false;
            card.classList.remove('dragging');
        });
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            links.length = 0;
            if (selected) { selected.classList.remove('selected'); selected = null; }
            draw();
            AudioFX.tvStatic(0.2);
        });
    }

    window.addEventListener('resize', draw);
    draw();
}

/* ============================================================
   MIDNIGHT CHANNEL 00:00 — secret hints mode
   ============================================================ */
function initMidnightMode() {
    const overlay = document.getElementById('midnightOverlay');
    if (!overlay) return;
    const trigger = document.getElementById('midnightTrigger');
    const closeBtn = document.getElementById('midnightClose');

    function open() {
        overlay.classList.add('open');
        AudioFX.tvStatic(0.55);
    }
    function close() {
        overlay.classList.remove('open');
        AudioFX.tvStatic(0.15);
    }

    if (trigger) trigger.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });

    let buffer = '';
    window.addEventListener('keydown', (e) => {
        if (/^[0:]$/.test(e.key)) buffer = (buffer + e.key).slice(-6);
        if (buffer.indexOf('0000') !== -1 || buffer.indexOf('00:00') !== -1) {
            buffer = '';
            open();
        }
    });
}
