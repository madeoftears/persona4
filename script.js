gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
    initRadar('inaBaRadar', false);
    initRadar('midnightRadar', true);
    initAnimations();
    initTarotCards();
    initWeatherWidget();
    initQuiz();
    initNavigation();
    initClueBoard();
    initMidnightMode();
    initDossier();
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

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const staticOnly = reduceMotion || isMobile;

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

        if (midnight && !staticOnly) {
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
    }

    if (staticOnly) {
        frame();
        return;
    }

    let rafId = 0;
    let running = true;
    let visible = true;

    function loop() {
        if (!running) return;
        frame();
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (running) return;
        running = true;
        rafId = requestAnimationFrame(loop);
    }

    function stop() {
        running = false;
        cancelAnimationFrame(rafId);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else if (visible) start();
    });

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            visible = entries[0].isIntersecting;
            if (visible && !document.hidden) start();
            else stop();
        }, { threshold: 0 }).observe(canvas);
    }

    loop();
}

/* ============================================================
   SCROLL ANIMATIONS
   ============================================================ */
function initAnimations() {
    gsap.from('.hero-panel', {
        duration: 1,
        opacity: 0,
        x: -60,
        ease: 'power3.out'
    });

    gsap.from('.hero-figure', {
        duration: 1.1,
        opacity: 0,
        y: 70,
        stagger: 0.1,
        delay: 0.15,
        ease: 'power3.out'
    });

    gsap.from('.hero-widget', {
        duration: 0.8,
        opacity: 0,
        y: 24,
        delay: 0.6,
        ease: 'power2.out'
    });

    gsap.from('.hero-actions .hero-btn', {
        duration: 0.8,
        opacity: 0,
        y: 24,
        stagger: 0.12,
        delay: 0.75,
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
    const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches
        && window.innerWidth > 768;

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

        if (!canTilt) return;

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
        const r = card.getBoundingClientRect();
        const br = board.getBoundingClientRect();
        return {
            x: r.left - br.left + r.width / 2,
            y: r.top - br.top + r.height / 2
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
        let lastDx = 0, lastDy = 0;
        let dragging = false, moved = false;

        card.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            dragging = true;
            moved = false;
            lastDx = 0;
            lastDy = 0;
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
            const nx = Math.max(0, Math.min(originX + dx, rect.width - card.offsetWidth));
            const ny = Math.max(0, Math.min(originY + dy, rect.height - card.offsetHeight));
            lastDx = nx - originX;
            lastDy = ny - originY;
            card.style.transform = `translate3d(${lastDx}px, ${lastDy}px, 0)`;
            draw();
        });

        function finish(commit) {
            if (!dragging) return;
            dragging = false;
            card.classList.remove('dragging');
            if (commit && moved) {
                card.style.left = (originX + lastDx) + 'px';
                card.style.top = (originY + lastDy) + 'px';
            }
            card.style.transform = '';
            draw();
            if (commit && !moved) toggleLink(card);
        }

        card.addEventListener('pointerup', () => finish(true));
        card.addEventListener('pointercancel', () => finish(false));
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

/* ============================================================
   CHARACTER DOSSIER — Persona 4 status-screen pop-up
   ============================================================ */
const DOSSIER_DATA = [
    {
        name: 'Ю Наруками',
        img: 'img/yu.png',
        arcana: 'Шут · The Fool',
        code: 'CASE-00 // WILD CARD',
        sub: 'Аркана: Шут · Стихия: Альмиghty / универсал',
        stats: [
            { k: 'Роль', v: 'Лидер отряда · универсал' },
            { k: 'Стихия', v: 'Almighty · все стихии' },
            { k: 'Оружие', v: 'Двуручные мечи' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Весной 2011 года Ю переехал из большого города в тихий Инабу на год — к дяде-детективу Рётаро Додзиме и маленькой двоюродной сестре Нанако. Спокойная провинциальная жизнь рухнула, когда город захлестнула череда загадочных убийств, а выключенный телевизор в полночь начал показывать лица жертв. Вместе с Ёсукэ, Тиэ и Юкико Ю проник в ТВ-мир, пробудил Персону и создал отряд расследования, чтобы спасать людей до наступления тумана. Как «дикая карта» (Wild Card) он носит в себе множество Персон и объединяет всех, кому нужна помощь.',
        shadow: 'Тень была и у Ю, но он не стал её отрицать. Столкнувшись с ней в жёлтом тумане, он честно принял собственные слабости и правду о себе вместо бегства — именно поэтому Идзанаги встал на его сторону. Его урок: настоящая сила рождается не из отрицания себя, а из честного принятия.',
        personas: [
            { label: 'Начальная', name: 'Идзанаги', desc: 'Бог-первопредок и бог творения из японской мифологии. Персона типа Шут ведёт Ю в первых боях, повелевает молнией (Дзио), а также владеет физической и универсальной магией. Символ начала пути и пробуждённого «я».' },
            { label: 'Пробуждённая', name: 'Идзанаги-но-Оками', desc: 'Высшая форма Персоны Ю, обретаемая лишь при достижении истины и максимальных связей с людьми. Владеет мощнейшей универсальной магией «Бессчётные истины» и служит свидетельством того, что герой прошёл свой путь до конца.' }
        ],
        quote: 'Ты — это я… а я — это ты.'
    },
    {
        name: 'Ёсукэ Ханамура',
        img: 'img/yosuke.png',
        arcana: 'Маг · The Magician',
        code: 'CASE-01 // WIND',
        sub: 'Аркана: Маг · Стихия: Ветер',
        stats: [
            { k: 'Роль', v: 'Быстрый боец · поддержка' },
            { k: 'Стихия', v: 'Ветер (Гару)' },
            { k: 'Оружие', v: 'Парные клинки' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Ёсукэ — сын менеджера сети «Дзюнес», переехавший в Инабу против своей воли. Он чувствует себя чужаком в провинции, скучает по городу и злится, что горожане винят его семью в разорении мелких лавок. Именно Ёсукэ первым идёт за Ю в ТВ-мир. Смерть Саки Кониси, в которую он был влюблён, становится его личной болью и толкает на поиски убийцы.',
        shadow: 'Тень Ёсукэ обнажила то, что он прятал: скуку, зависть к Ю и желание быть в центре внимания, готовность играть в героя ради острых ощущений. Отрицая Тень, он едва не погиб. Приняв её, Ёсукэ признал, что пришёл сюда и ради собственных чувств, и ради желания помочь, — и обрёл Дзирайю.',
        personas: [
            { label: 'Начальная', name: 'Дзирайя', desc: 'Легендарный ниндзя из мифов, ловкий боец и наставник. Персона ветра: атакует стихией Гару, ускоряется и поддерживает союзников. Воплощение юношеской дерзости и мечты о геройстве.' },
            { label: 'Пробуждённая', name: 'Сусаноо', desc: 'Бог бури, победитель дракона Ямата-но-Ороти. Даёт Ёсукэ мощный ветер и повышенную скорость. Символ взросления и настоящей, а не показной храбрости.' }
        ],
        quote: 'Не переживай, партнёр — я всегда прикрою твою спину!'
    },
    {
        name: 'Юкико Амаги',
        img: 'img/yukiko.png',
        arcana: 'Верховная Жрица · The Priestess',
        code: 'CASE-02 // FIRE',
        sub: 'Аркана: Верховная Жрица · Стихия: Огонь',
        stats: [
            { k: 'Роль', v: 'Магический дамагер · лекарь' },
            { k: 'Стихия', v: 'Огонь (Аги)' },
            { k: 'Оружие', v: 'Боевые веера' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Юкико — наследница семейной гостиницы «Амаги», местная красавица и образцовая дочь. За этим идеалом скрывается девушка, уставшая от чужих ожиданий: она не хочет управлять гостиницей, мечтает о собственной жизни, но боится разочаровать семью. В начале истории её похищает убийца и сбрасывает в ТВ-мир, где друзья приходят ей на помощь.',
        shadow: 'Тень Юкико явилась в образе «птицы в клетке», мечтающей, чтобы её похитил рыцарь и увёз прочь от ненавистной судьбы. Она кричала, что Юкико жаждет лишь быть спасённой и не хочет решать ничего сама. Признав это, Юкико выбрала собственный путь — и пробудила Конохану Сакуя.',
        personas: [
            { label: 'Начальная', name: 'Конохана Сакуя', desc: 'Дева, дочь священной горы Фудзи и символ цветущей вишни. Персона огня: владеет Аги и целительной магией. Олицетворяет красоту, хрупкость и скрытую за ними силу.' },
            { label: 'Пробуждённая', name: 'Аматэрасу', desc: 'Богиня солнца и прародительница императорского рода. Даёт Юкико испепеляющий огонь и мощное исцеление. Символ того, что она сама стала источником света и решимости.' }
        ],
        quote: 'Я больше не позволю решать за меня — это моя жизнь!'
    },
    {
        name: 'Тиэ Сатонака',
        img: 'img/chie.png',
        arcana: 'Колесница · The Chariot',
        code: 'CASE-03 // ICE',
        sub: 'Аркана: Колесница · Стихия: Лёд',
        stats: [
            { k: 'Роль', v: 'Физический боец · скорость' },
            { k: 'Стихия', v: 'Лёд (Буфу)' },
            { k: 'Оружие', v: 'Боевые боты и перчатки' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Тиэ — одноклассница Ю, жизнерадостная и вспыльчивая любительница кунг-фу и мяса. Она лучшая подруга Юкико и готова защищать её ценой всего. За боевым задором прячется неуверенность: Тиэ боится, что её считают «своим парнем», а не девушкой, и что без Юкико она никому не нужна. Когда убийца похищает Юкико, Тиэ первой бросается в ТВ-мир.',
        shadow: 'Тень Тиэ кричала, что она лишь трусиха, подпевающая сильным, а дружба с Юкико была для неё способом держать подругу при себе. Тиэ пришлось признать свои эгоистичные и ревнивые чувства. Приняв Тень, она поняла: настоящая связь не требует контроля, — и пробудила Томоэ.',
        personas: [
            { label: 'Начальная', name: 'Томоэ', desc: 'Легендарная женщина-воин и наставница в боевых искусствах. Персона льда: владеет Буфу, сочетая магию холода с сокрушительными ударами ног. Символ упорства и прямоты.' },
            { label: 'Пробуждённая', name: 'Судзука Гонгэн', desc: 'Богиня-покровительница воинов. Усиливает лёд и физическую мощь Тиэ. Воплощение зрелой силы, которая больше не прячется за показной бравадой.' }
        ],
        quote: 'Я не отступлю! Я защищу всех, кто мне дорог!'
    },
    {
        name: 'Кандзи Тацуми',
        img: 'img/kanji.png',
        arcana: 'Император · The Emperor',
        code: 'CASE-04 // LIGHTNING',
        sub: 'Аркана: Император · Стихия: Электричество',
        stats: [
            { k: 'Роль', v: 'Танк · физическая мощь' },
            { k: 'Стихия', v: 'Электричество (Дзио)' },
            { k: 'Оружие', v: 'Тяжёлые кувалды' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Кандзи — грозный старшеклассник из семьи владельцев тканевой лавки «Тацуми». Город боится его, считая хулиганом, который сбивает байкеров. На самом деле Кандзи стыдится своей внешней грубости и тайно любит милое: шьёт, мастерит и вяжет. Его смущают собственная нежность и смятение в чувствах, из-за чего он отчаянно защищает свою «мужскую» репутацию.',
        shadow: 'Тень Кандзи — гротескная карикатура, кричавшая, что ему нет места среди «нормальных» и что он одновременно грубиян и ранимое существо. Кандзи пришлось признать своё настоящее «я» и перестать его стыдиться. Приняв Тень, он обрёл Такэ-Микадзути.',
        personas: [
            { label: 'Начальная', name: 'Такэ-Микадзути', desc: 'Громовой бог и спутник богини войны. Персона электричества: бьёт Дзио и тяжёлыми физическими атаками. Воплощение безграничной решимости и силы.' },
            { label: 'Пробуждённая', name: 'Рокутэн Мао', desc: 'Демон-царь шестого неба. Усиливает молнию и физическую мощь Кандзи. Символ того, что его сила теперь служит защите, а не устрашению.' }
        ],
        quote: 'Я — это я! И мне не стыдно за то, кто я есть!'
    },
    {
        name: 'Рисэ Кудзикава',
        img: 'img/rise.png',
        arcana: 'Влюблённые · The Lovers',
        code: 'CASE-05 // SUPPORT',
        sub: 'Аркана: Влюблённые · Стихия: Поддержка',
        stats: [
            { k: 'Роль', v: 'Навигатор · поддержка' },
            { k: 'Стихия', v: 'Поддержка (анализ и лечение)' },
            { k: 'Оружие', v: 'Сканирование и анализ' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Рисэ — известная японская идол «Ризетт», вернувшаяся в родную Инабу, чтобы отдохнуть и помочь в семейной лавке тофу. Её мучает разрыв между сценическим образом и настоящей, «скучной» собой: она боится, что без сцены и поклонников она никто. Убийца похищает её, и она едва не погибает, отказавшись принять свою Тень.',
        shadow: 'Тень Рисэ приняла облик вульгарной, насмешливой «Ризетт», которая издевалась над хозяйкой и обвиняла её в том, что та видит в фанатах лишь инструмент, а на сцену пришла ради собственной славы. Друзья спасают Рисэ, и она признаёт правду — это открывает ей путь к Химико.',
        personas: [
            { label: 'Начальная', name: 'Химико', desc: 'Древняя шаманка-жрица, обладающая даром предвидения. Персона поддержки: анализирует врагов, лечит союзников и направляет отряд в бою. Символ чуткости и интуиции.' },
            { label: 'Пробуждённая', name: 'Кандзэон', desc: 'Бодхисаттва милосердия, слышащая все молитвы мира. Даёт Рисэ ещё более сильную поддержку и защиту. Воплощение искренней, а не показной любви к людям.' }
        ],
        quote: 'Я хочу, чтобы меня любили такой, какая я есть — а не только на сцене!'
    },
    {
        name: 'Тедди',
        img: 'img/teddie.png',
        arcana: 'Звезда · The Star',
        code: 'CASE-06 // ICE',
        sub: 'Аркана: Звезда · Стихия: Лёд',
        stats: [
            { k: 'Роль', v: 'Боец · лекарь' },
            { k: 'Стихия', v: 'Лёд (Буфу)' },
            { k: 'Оружие', v: 'Острые когти' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Тедди — загадочный обитатель ТВ-мира, поначалу пустая оболочка-Тень без собственного «я». Он находит отряд расследования, провожает друзей по каналам и постепенно обретает личность. Тедди помогает спасать жертв, а вскоре сам становится полноправным бойцом. Его главная боль — он не человек и не знает, существует ли на самом деле.',
        shadow: 'Тень Тедди — его собственное «ничто»: пустая форма кричала, что он лишь искусственная подделка без души и будущего. Столкнувшись с этой пустотой и приняв её, Тедди понял, что реальность — не в теле, а в связях с другими, — и пробудил Кинтоки-Додзи.',
        personas: [
            { label: 'Начальная', name: 'Кинтоки-Додзи', desc: 'Легендарный мальчик-богатырь с медвежьей силой. Персона льда: бьёт Буфу и лечит союзников. Воплощение детской искренности и желания быть нужным.' },
            { label: 'Пробуждённая', name: 'Камуй', desc: 'Верховный айнский бог-творец земли. Усиливает лёд и целительство Тедди. Символ того, что он вырос из «пустой оболочки» в настоящую личность.' }
        ],
        quote: 'Я не пустой! Я существую — потому что у меня есть друзья!'
    },
    {
        name: 'Наото Сироганэ',
        img: 'img/naoto.png',
        arcana: 'Фортуна · The Fortune',
        code: 'CASE-07 // LIGHT-DARK',
        sub: 'Аркана: Фортуна · Стихия: Свет / Тьма',
        stats: [
            { k: 'Роль', v: 'Снайпер · аналитик' },
            { k: 'Стихия', v: 'Свет (Хама) и Тьма (Мудо)' },
            { k: 'Оружие', v: 'Пистолеты' },
            { k: 'Отряд', v: 'Расследование Инабы' }
        ],
        history: 'Наото — юный гений-детектив, «принц сыска», приехавший в Инабу раскрыть дело о серийных убийствах. За мальчишеским обликом скрывается девушка: чтобы её всерьёз принимали в мужской профессии, она годами выдаёт себя за юношу. Наото болезненно воспринимает, что её не признают из-за возраста и пола, и хочет доказать свою состоятельность любой ценой.',
        shadow: 'Тень Наото высмеивала её как «ребёнка, играющего в детектива», которому не хватает лишь куклы и одобрения взрослых. Она вскрыла тайное желание Наото, чтобы её опекали и принимали такой, какая она есть. Приняв свою Тень, Наото обрела Сукуна-Хикону.',
        personas: [
            { label: 'Начальная', name: 'Сукуна-Хикона', desc: 'Бог-карлик, помощник божеств и мастер целительства. Персона света и тьмы: владеет Хама и Мудо, мгновенно уничтожая врагов. Олицетворяет острый ум и скрытую глубину.' },
            { label: 'Пробуждённая', name: 'Ямато-Такэру', desc: 'Принц-герой и победитель чудовищ. Усиливает свет, тьму и универсальную магию Наото. Символ взрослой уверенности и признанной гениальности.' }
        ],
        quote: 'Истина не знает возраста — я докажу это делом!'
    }
];

function initDossier() {
    const overlay = document.getElementById('dossierOverlay');
    if (!overlay) return;

    const closeBtn = document.getElementById('dossierClose');
    const img = document.getElementById('dossierImg');
    const arcana = document.getElementById('dossierArcana');
    const code = document.getElementById('dossierCode');
    const name = document.getElementById('dossierName');
    const sub = document.getElementById('dossierSub');
    const stats = document.getElementById('dossierStats');
    const history = document.getElementById('dossierHistory');
    const shadow = document.getElementById('dossierShadow');
    const personas = document.getElementById('dossierPersonas');
    const quote = document.getElementById('dossierQuote');

    function render(d) {
        img.src = d.img;
        img.alt = d.name + ' — досье персонажа';
        arcana.textContent = d.arcana;
        code.textContent = d.code;
        name.textContent = d.name;
        sub.textContent = d.sub;
        history.textContent = d.history;
        shadow.textContent = d.shadow;
        quote.textContent = d.quote;

        stats.innerHTML = d.stats
            .map(s => `<div class="dossier-stat"><b>${s.k}</b> ${s.v}</div>`)
            .join('');

        personas.innerHTML = d.personas
            .map(p => `
                <div class="dossier-persona">
                    <span class="p-label">${p.label}</span>
                    <h5>${p.name}</h5>
                    <p>${p.desc}</p>
                </div>`)
            .join('');
    }

    function open(member) {
        const d = DOSSIER_DATA[member];
        if (!d) return;
        render(d);
        overlay.classList.add('open');
        AudioFX.confirm();
        gsap.from('.dossier-panel', {
            duration: 0.5,
            opacity: 0,
            y: 40,
            scale: 0.96,
            ease: 'back.out(1.4)'
        });
        if (window.lucide) lucide.createIcons();
    }

    function close() {
        if (!overlay.classList.contains('open')) return;
        overlay.classList.remove('open');
        AudioFX.nav();
    }

    document.querySelectorAll('.tarot-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.persona-btn')) return;
            open(parseInt(card.getAttribute('data-member'), 10));
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });
}
