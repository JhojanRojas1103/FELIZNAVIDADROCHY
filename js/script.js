// Bienvenida de quince segundos; también puede omitirse con el botón.
const intro=document.getElementById('intro'), main=document.getElementById('main');let entered=false;
function enter(){if(entered)return;entered=true;intro.classList.add('hide');main.classList.add('ready');stopCurrentFireworks();stopCurrentFireworks=initFireworks('fireworks');setTimeout(()=>intro.remove(),1100)}
const introTimer=setTimeout(enter,10000);
const skipIntroButton=document.getElementById('skipIntro');
if(skipIntroButton){
  skipIntroButton.addEventListener('click',()=>{
    clearTimeout(introTimer);
    enter();
  });
}
// Estrellas de la pantalla inicial.
const stars=document.getElementById('introStars');for(let i=0;i<(window.innerWidth <= 760 ? 24 : 48);i++){const s=document.createElement('i');s.style.left=Math.random()*100+'%';s.style.top=Math.random()*100+'%';s.style.animationDelay=Math.random()*2+'s';s.style.opacity=.25+Math.random()*.7;stars.appendChild(s)}
// Nieve ligera y adaptable.
const snow=document.getElementById('snow');for(let i=0;i<(window.innerWidth <= 760 ? 30 : 55);i++){const f=document.createElement('span');f.className='flake';f.textContent=Math.random()>.55?'✦':'•';f.style.left=Math.random()*100+'%';f.style.fontSize=(7+Math.random()*11)+'px';f.style.animationDuration=(9+Math.random()*15)+'s';f.style.animationDelay=(-Math.random()*20)+'s';f.style.opacity=.25+Math.random()*.65;snow.appendChild(f)}

// Lluvia navideña discreta en la bienvenida y alrededor del regalo.
function createEmojiRain(containerId, emojis, amount){
  const container=document.getElementById(containerId);
  if(!container)return;
  container.replaceChildren();
  for(let i=0;i<amount;i++){
    const item=document.createElement('span');
    const emoji=emojis[Math.floor(Math.random()*emojis.length)];
    item.className='rain-emoji'+(emoji==='❄️'?' snow-white':'');
    item.textContent=emoji==='❄️'?'❄︎':emoji;
    item.setAttribute('aria-hidden','true');
    item.style.left=(3+Math.random()*94)+'%';
    item.style.fontSize=(emoji==='❄️'?15:14)+Math.random()*8+'px';
    const duration=10+Math.random()*9;
    item.style.setProperty('--duration',duration+'s');
    item.style.animationDelay=(-Math.random()*duration)+'s';
    item.style.setProperty('--drift',(Math.random()*70-35)+'px');
    container.appendChild(item);
  }
}
createEmojiRain('introEmojiRain',['🎅','🎄','☃️','❄️','❄️'],window.innerWidth <= 760 ? 9 : 16);
createEmojiRain('giftEmojiRain',['🎅','🎄','❄️','☃️','🎁'],window.innerWidth <= 760 ? 9 : 16);
// La segunda lluvia queda activa desde el inicio y cubre todo el viewport.
// Así los emojis ya están cayendo antes de llegar a la sección del regalo.
const giftRain=document.getElementById('giftEmojiRain');
if(giftRain) giftRain.classList.add('active');


// Fuegos artificiales optimizados: solo se ejecuta el motor de la pantalla visible.
let stopCurrentFireworks = () => {};

function initFireworks(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return () => {};

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return () => {};

  let w = 0, h = 0;
  let particles = [], rockets = [];
  let lastLaunch = 0;
  let launchGap = 1900;
  let rafId = 0;
  let stopped = false;
  const isMobile = window.innerWidth <= 760;
  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
  const maxParticles = isMobile ? 180 : 320;
  const colors = ['#ff4057','#ffb52e','#fff36b','#42e8c5','#42b7ff','#b78aff','#ff72d2','#ffffff','#8cff69'];

  function resize() {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(x, y, color) {
    const count = isMobile ? 38 : 58;
    for (let i = 0; i < count && particles.length < maxParticles; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .12;
      const speed = .9 + Math.random() * (isMobile ? 2.4 : 3.1);
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 42 + Math.random() * 25, max: 67, color,
        size: .8 + Math.random() * 1.5,
        twinkle: Math.random() > .65
      });
    }
  }

  function launch() {
    rockets.push({
      x: w * (.1 + Math.random() * .8), y: h + 8,
      vx: (Math.random() - .5) * 1.3,
      vy: -(4.8 + Math.random() * 1.8),
      targetY: h * (.14 + Math.random() * .35),
      color: colors[Math.floor(Math.random() * colors.length)],
      trail: []
    });
  }

  function frame(t) {
    if (stopped || document.hidden) return;
    ctx.clearRect(0, 0, w, h);

    if (t - lastLaunch > launchGap && rockets.length < 2) {
      launch();
      lastLaunch = t;
      launchGap = (isMobile ? 2400 : 1700) + Math.random() * 1400;
    }

    for (const r of rockets) {
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 6) r.trail.shift();
      r.x += r.vx;
      r.y += r.vy;
      r.vy += .035;
      ctx.globalAlpha = .55;
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
      if (r.y <= r.targetY) {
        burst(r.x, r.y, r.color);
        r.y = -100;
      }
    }
    rockets = rockets.filter(r => r.y !== -100);

    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      p.vx *= .986; p.vy = p.vy * .986 + .026;
      p.life--;
      ctx.globalAlpha = Math.max(0, p.life / p.max) * (p.twinkle && p.life % 8 < 4 ? .5 : .85);
      ctx.fillStyle = p.color;
      // Se elimina shadowBlur por partícula: es uno de los cálculos más costosos en móviles.
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    particles = particles.filter(p => p.life > 0);
    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(frame);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!stopped) {
      rafId = requestAnimationFrame(frame);
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  setTimeout(() => { if (!stopped) burst(w * .28, h * .27, colors[1]); }, 350);
  setTimeout(() => { if (!stopped) burst(w * .72, h * .32, colors[4]); }, 900);
  rafId = requestAnimationFrame(frame);

  return function stop() {
    stopped = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    ctx.clearRect(0, 0, w, h);
    particles = [];
    rockets = [];
  };
}

// La bienvenida inicia con sus fuegos artificiales. Al entrar, se detienen
// completamente y se activa el motor de la página principal.
stopCurrentFireworks = initFireworks('fireworksIntro');

// Regalo y carta.
const giftButton=document.getElementById('giftButton'),letter=document.getElementById('letter'),giftHint=document.getElementById('giftHint');giftButton.addEventListener('click',()=>{const open=giftButton.classList.toggle('opened');letter.classList.toggle('show',open);giftButton.setAttribute('aria-expanded',String(open));giftHint.textContent=open?'Tu sorpresa está aquí ❤️':'Toca el regalo para abrirlo ✨';if(open)setTimeout(()=>letter.scrollIntoView({behavior:'smooth',block:'center'}),350)});

// =========================================
// MÚSICA DE FONDO NAVIDEÑA
// =========================================

const backgroundMusic = document.getElementById('backgroundMusic');
const soundButton = document.getElementById('soundButton');

let musicStarted = false;

async function startMusic() {
  if (musicStarted || !backgroundMusic) return;

  try {
    backgroundMusic.volume = 0.65;
    await backgroundMusic.play();

    musicStarted = true;

    soundButton.textContent = '♫';
    soundButton.dataset.playing = 'true';
    soundButton.setAttribute('aria-label', 'Pausar música navideña');
    soundButton.title = 'Pausar música navideña';

  } catch (error) {
    console.log('El navegador espera una interacción para reproducir música.');
  }
}

// Intentar reproducción automática al cargar.
startMusic();

// Si el navegador bloquea el autoplay,
// iniciar con el primer toque o clic en cualquier parte.
document.addEventListener('pointerdown', (event) => {
  if (event.target.closest('#soundButton')) return;
  startMusic();
}, { once: true });

document.addEventListener('keydown', startMusic, { once: true });

// Botón para pausar o reanudar manualmente.
soundButton.addEventListener('click', async () => {

  if (backgroundMusic.paused) {
    try {
      await backgroundMusic.play();
      musicStarted = true;
    } catch (error) {
      console.log('No se pudo reproducir la música:', error);
    }

  } else {
    backgroundMusic.pause();
  }
});

// Sincronizar el icono.
backgroundMusic.addEventListener('play', () => {
  soundButton.textContent = '♫';
  soundButton.dataset.playing = 'true';
  soundButton.setAttribute('aria-label', 'Pausar música navideña');
});

backgroundMusic.addEventListener('pause', () => {
  soundButton.textContent = '♪';
  soundButton.dataset.playing = 'false';
  soundButton.setAttribute('aria-label', 'Reproducir música navideña');
});

// =========================================
// LLUVIA DE ESTRELLAS Y DESTELLOS ✦
// =========================================

function createSparkles(containerId, amount) {
  const container = document.getElementById(containerId);

  if (!container) return;

  container.replaceChildren();

  const symbols = ['✦', '✧', '⋆', '•', '✶'];

  for (let i = 0; i < amount; i++) {
    const star = document.createElement('span');

    star.className = 'sparkle';
    star.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    star.style.left = Math.random() * 100 + '%';

    star.style.fontSize =
      (5 + Math.random() * 15) + 'px';

    star.style.setProperty(
      '--fall-duration',
      (12 + Math.random() * 16) + 's'
    );

    star.style.setProperty(
      '--twinkle-duration',
      (1.2 + Math.random() * 2.5) + 's'
    );

    star.style.setProperty(
      '--fall-delay',
      (-Math.random() * 25) + 's'
    );

    star.style.setProperty(
      '--twinkle-delay',
      (-Math.random() * 3) + 's'
    );

    star.style.setProperty(
      '--drift',
      (Math.random() * 100 - 50) + 'px'
    );

    container.appendChild(star);
  }
}

// Protector de pantalla
createSparkles('introSparkles', window.innerWidth <= 760 ? 28 : 50);

// Página principal: Un detalle para ti
createSparkles('pageSparkles', window.innerWidth <= 760 ? 35 : 65);



// Mantiene sincronizado el icono si el audio cambia desde los controles del dispositivo.
backgroundMusic.addEventListener('pause',()=>{soundButton.textContent='♪';soundButton.dataset.playing='false';soundButton.setAttribute('aria-label','Reproducir música navideña');});
backgroundMusic.addEventListener('play',()=>{soundButton.textContent='♫';soundButton.dataset.playing='true';soundButton.setAttribute('aria-label','Pausar música navideña');});
