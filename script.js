gsap.registerPlugin(ScrollTrigger);

lucide.createIcons();

document.addEventListener('DOMContentLoaded', () => {
    initAnimations();
    initTarotCards();
    initWeatherWidget();
    initQuiz();
    initNavigation();
});

function initAnimations() {
    gsap.from('.site-title', {
        duration: 1.2,
        opacity: 0,
        y: -50,
        ease: 'power3.out'
    });

    gsap.from('.nav-link', {
        duration: 0.8,
        opacity: 0,
        y: 20,
        stagger: 0.1,
        ease: 'power2.out',
        delay: 0.5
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
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            duration: 0.6,
            opacity: 0,
            y: 30,
            delay: i * 0.1,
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

function initTarotCards() {
    const tarotCards = document.querySelectorAll('.tarot-card');
    
    tarotCards.forEach(card => {
        const buttons = card.querySelectorAll('.persona-btn');
        const personaNames = card.querySelectorAll('.persona-name');
        
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const form = btn.getAttribute('data-form');
                
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                personaNames.forEach(name => {
                    name.classList.remove('active');
                    if (name.classList.contains(form)) {
                        name.classList.add('active');
                    }
                });
            });
        });
    });
}

function initWeatherWidget() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    const displays = document.querySelectorAll('.weather-display');
    
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.getAttribute('data-mode');
            
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            displays.forEach(display => {
                display.classList.remove('active');
                if (display.classList.contains(mode)) {
                    display.classList.add('active');
                }
            });
            
            lucide.createIcons();
        });
    });
}

function initQuiz() {
    const questions = document.querySelectorAll('.quiz-question');
    const result = document.querySelector('.quiz-result');
    const restartBtn = document.querySelector('.quiz-restart');
    const arcanaScores = {
        fool: 0,
        magician: 0,
        priestess: 0,
        chariot: 0,
        emperor: 0,
        lovers: 0,
        star: 0,
        fortune: 0
    };
    
    const arcanaData = {
        fool: {
            name: 'THE FOOL • Шут',
            icon: '0',
            desc: 'Ты — воплощение безграничного потенциала и новых начинаний. Подобно Ю Наруками, ты открыт миру, готов принять вызовы судьбы и вести за собой. Твоя сила в способности адаптироваться, объединять людей и находить путь даже в густом тумане неопределённости.'
        },
        magician: {
            name: 'THE MAGICIAN • Маг',
            icon: 'I',
            desc: 'Ты — воплощение ловкости и креативного подхода. Подобно Ёсукэ, ты умеешь находить нестандартные решения и поддерживать команду. Твоя энергия, смекалка и способность действовать быстро делают тебя незаменимым союзником в любой ситуации.'
        },
        priestess: {
            name: 'THE PRIESTESS • Жрица',
            icon: 'II',
            desc: 'Ты — воплощение мудрости, спокойствия и внутренней силы. Подобно Юкико, ты обладаешь глубоким пониманием ситуаций и людей. Твоя элегантность и способность сохранять хладнокровие в критические моменты вдохновляют окружающих.'
        },
        chariot: {
            name: 'THE CHARIOT • Колесница',
            icon: 'VII',
            desc: 'Ты — воплощение энергии, решимости и прямого действия. Подобно Тиэ, ты не боишься бросаться в бой первой, защищая тех, кто тебе дорог. Твоя страсть, упорство и физическая сила — твоё главное оружие против любых Теней.'
        },
        emperor: {
            name: 'THE EMPEROR • Император',
            icon: 'IV',
            desc: 'Ты — воплощение силы, авторитета и защиты. Подобно Кандзи, за твоей суровой внешностью скрывается верное и чуткое сердце. Ты готов сражаться за справедливость и отстаивать то, во что веришь, несмотря на мнение окружающих.'
        },
        lovers: {
            name: 'THE LOVERS • Влюблённые',
            icon: 'VI',
            desc: 'Ты — воплощение гармонии, понимания и поддержки. Подобно Рисэ, ты умеешь видеть истинную суть людей и помогать им раскрыть свой потенциал. Твоя эмпатия и способность объединять команду — твоя величайшая сила.'
        },
        star: {
            name: 'THE STAR • Звезда',
            icon: 'XVII',
            desc: 'Ты — воплощение надежды, чистоты и искренности. Подобно Тедди, ты привносишь свет и позитив даже в самые мрачные ситуации. Твоя открытость миру и желание понять себя делают тебя уникальным и незаменимым.'
        },
        fortune: {
            name: 'THE FORTUNE • Фортуна',
            icon: 'X',
            desc: 'Ты — воплощение логики, проницательности и поиска истины. Подобно Наото, ты анализируешь каждую деталь и не успокоишься, пока не раскроешь тайну. Твой острый ум и дедуктивные способности — ключ к разгадке самых сложных головоломок.'
        }
    };
    
    document.querySelectorAll('.quiz-option').forEach(option => {
        option.addEventListener('click', () => {
            const arcana = option.getAttribute('data-arcana');
            const nextQ = option.getAttribute('data-next');
            const isResult = option.getAttribute('data-result');
            
            if (arcana) {
                arcanaScores[arcana]++;
            }
            
            if (isResult) {
                showResult();
            } else {
                questions.forEach(q => q.classList.remove('active'));
                document.querySelector(`[data-question="${nextQ}"]`).classList.add('active');
            }
            
            lucide.createIcons();
        });
    });
    
    function showResult() {
        let maxScore = 0;
        let topArcana = 'fool';
        
        for (const [arcana, score] of Object.entries(arcanaScores)) {
            if (score > maxScore) {
                maxScore = score;
                topArcana = arcana;
            }
        }
        
        const data = arcanaData[topArcana];
        
        questions.forEach(q => q.classList.remove('active'));
        result.classList.add('active');
        
        document.querySelector('.result-icon').textContent = data.icon;
        document.querySelector('.result-name').textContent = data.name;
        document.querySelector('.result-desc').textContent = data.desc;
        
        gsap.from('.result-arcana', {
            duration: 0.8,
            opacity: 0,
            scale: 0.8,
            ease: 'back.out(1.7)'
        });
        
        lucide.createIcons();
    }
    
    restartBtn.addEventListener('click', () => {
        for (const key in arcanaScores) {
            arcanaScores[key] = 0;
        }
        
        result.classList.remove('active');
        questions.forEach(q => q.classList.remove('active'));
        document.querySelector('[data-question="0"]').classList.add('active');
        
        lucide.createIcons();
    });
}

function initNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            
            if (target) {
                gsap.to(window, {
                    duration: 1,
                    scrollTo: {
                        y: target,
                        offsetY: 100
                    },
                    ease: 'power2.inOut'
                });
            }
        });
    });
}

setInterval(() => {
    lucide.createIcons();
}, 1000);