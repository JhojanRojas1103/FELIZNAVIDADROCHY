// Bienvenida de quince segundos; también puede omitirse con el botón.
const intro=document.getElementById('intro'), main=document.getElementById('main');let entered=false;
function enter(){if(entered)return;entered=true;intro.classList.add('hide');main.classList.add('ready');setTimeout(()=>intro.remove(),1100)}
const introTimer=setTimeout(enter,15000);
const skipIntroButton=document.getElementById('skipIntro');
if(skipIntroButton){
  skipIntroButton.addEventListener('click',()=>{
    clearTimeout(introTimer);
    enter();
  });
}
// Estrellas de la pantalla inicial.
const stars=document.getElementById('introStars');for(let i=0;i<48;i++){const s=document.createElement('i');s.style.left=Math.random()*100+'%';s.style.top=Math.random()*100+'%';s.style.animationDelay=Math.random()*2+'s';s.style.opacity=.25+Math.random()*.7;stars.appendChild(s)}
// Nieve ligera y adaptable.
const snow=document.getElementById('snow');for(let i=0;i<78;i++){const f=document.createElement('span');f.className='flake';f.textContent=Math.random()>.55?'✦':'•';f.style.left=Math.random()*100+'%';f.style.fontSize=(7+Math.random()*11)+'px';f.style.animationDuration=(9+Math.random()*15)+'s';f.style.animationDelay=(-Math.random()*20)+'s';f.style.opacity=.25+Math.random()*.65;snow.appendChild(f)}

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
createEmojiRain('introEmojiRain',['🎅','🎄','☃️','❄️','❄️'],21);
createEmojiRain('giftEmojiRain',['🎅','🎄','❄️','☃️','🎁'],20);
// La segunda lluvia queda activa desde el inicio y cubre todo el viewport.
// Así los emojis ya están cayendo antes de llegar a la sección del regalo.
const giftRain=document.getElementById('giftEmojiRain');
if(giftRain) giftRain.classList.add('active');


// Fuegos artificiales multicolor: cohetes, estelas y explosiones en varios tonos.

// Fuegos artificiales multicolor en el protector y en la página principal.
function initFireworks(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (reduceMotion) return;

  let w = 0;
  let h = 0;
  let particles = [];
  let rockets = [];
  let lastLaunch = 0;
  let launchGap = 1100;

  const colors = [
    '#ff4057', '#ffb52e', '#fff36b',
    '#42e8c5', '#42b7ff', '#b78aff',
    '#ff72d2', '#ffffff', '#8cff69'
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // El canvas del protector ocupa toda la pantalla.
    w = canvas.clientWidth;
    h = canvas.clientHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  function burst(x, y, color) {
    const count = 75 + Math.floor(Math.random() * 50);

    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .12;
      const speed = 1.1 + Math.random() * 3.7;

      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 55 + Math.random() * 35,
        max: 90,
        color,
        size: .8 + Math.random() * 2.1,
        twinkle: Math.random() > .55
      });
    }

    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 2.2;

      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 35,
        max: 35,
        color: '#fff7d6',
        size: 1.5 + Math.random() * 1.5,
        twinkle: true
      });
    }
  }

  function launch() {
    const x = w * (.1 + Math.random() * .8);
    const targetY = h * (.12 + Math.random() * .42);
    const color = colors[Math.floor(Math.random() * colors.length)];

    rockets.push({
      x,
      y: h + 8,
      vx: (Math.random() - .5) * 1.8,
      vy: -(5.2 + Math.random() * 2.3),
      targetY,
      color,
      trail: []
    });
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);

    if (t - lastLaunch > launchGap) {
      launch();
      lastLaunch = t;
      launchGap = 1000 + Math.random() * 1600;
    }

    rockets = rockets.filter(r => r.y > r.targetY);

    for (const r of rockets) {
      r.trail.push({ x: r.x, y: r.y });

      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += .035;

      r.trail.forEach((p, i) => {
        ctx.globalAlpha = (i / r.trail.length) * .65;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      if (r.y <= r.targetY) {
        burst(r.x, r.y, r.color);
        r.y = -100;
      }
    }

    rockets = rockets.filter(r => r.y !== -100);
    particles = particles.filter(p => p.life > 0);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= .986;
      p.vy = p.vy * .986 + .026;
      p.life--;

      ctx.globalAlpha =
        Math.max(0, p.life / p.max) *
        (p.twinkle && p.life % 8 < 4 ? .45 : .9);

      ctx.fillStyle = p.color;
      ctx.shadowBlur = p.twinkle ? 9 : 4;
      ctx.shadowColor = p.color;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }

  // Explosiones iniciales para que el efecto se note enseguida.
  setTimeout(() => burst(w * .25, h * .25, colors[1]), 350);
  setTimeout(() => burst(w * .76, h * .32, colors[4]), 900);

  requestAnimationFrame(frame);
}

// Activar los fuegos artificiales en ambas pantallas.
initFireworks('fireworksIntro');
initFireworks('fireworks');


// Regalo y carta.
const giftButton=document.getElementById('giftButton'),letter=document.getElementById('letter'),giftHint=document.getElementById('giftHint');giftButton.addEventListener('click',()=>{const open=giftButton.classList.toggle('opened');letter.classList.toggle('show',open);giftButton.setAttribute('aria-expanded',String(open));giftHint.textContent=open?'Tu sorpresa está aquí ❤️':'Toca el regalo para abrirlo ✨';if(open)setTimeout(()=>letter.scrollIntoView({behavior:'smooth',block:'center'}),350)});
// Música de fondo: agrega musica-navidad.mp3 junto a index.html.
const backgroundMusic=document.getElementById('backgroundMusic');
const soundButton=document.getElementById('soundButton');
soundButton.addEventListener('click',async()=>{
  try{
    if(backgroundMusic.paused){
      await backgroundMusic.play();
      soundButton.textContent='♫';
      soundButton.dataset.playing='true';
      soundButton.setAttribute('aria-label','Pausar música navideña');
      soundButton.title='Pausar música navideña';
    }else{
      backgroundMusic.pause();
      soundButton.textContent='♪';
      soundButton.dataset.playing='false';
      soundButton.setAttribute('aria-label','Reproducir música navideña');
      soundButton.title='Reproducir música navideña';
    }
  }catch(error){
    soundButton.setAttribute('aria-label','No se pudo reproducir. Revisa musica-navidad.mp3');
    soundButton.title='Revisa que musica-navidad.mp3 esté en la misma carpeta';
    console.warn('No se pudo cargar musica-navidad.mp3:',error);
  }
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
createSparkles('introSparkles', 65);

// Página principal: Un detalle para ti
createSparkles('pageSparkles', 85);



// Mantiene sincronizado el icono si el audio cambia desde los controles del dispositivo.
backgroundMusic.addEventListener('pause',()=>{soundButton.textContent='♪';soundButton.dataset.playing='false';soundButton.setAttribute('aria-label','Reproducir música navideña');});
backgroundMusic.addEventListener('play',()=>{soundButton.textContent='♫';soundButton.dataset.playing='true';soundButton.setAttribute('aria-label','Pausar música navideña');});
