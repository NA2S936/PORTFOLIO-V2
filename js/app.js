// ── UTILITAIRES ──

let currentPage = 'splash';
let isDark = false;

function getLogo(key) {
  if (!key) return null;
  const map = {
    ELITE_LOGO, MIA_LOGO, PIX_LOGO, RGPD_LOGO, IFEO_LOGO, GENIUS_LOGO, ANSSI_LOGO
  };
  return map[key] || null;
}

function navigate(page) {
  if (page === currentPage) return;
  const wrapper = document.getElementById('app-wrapper');
  if (wrapper) {
    wrapper.style.opacity = '0';
    setTimeout(() => {
      currentPage = page;
      renderPage(page);
      wrapper.style.opacity = '1';
      window.scrollTo(0, 0);
    }, 300);
  } else {
    currentPage = page;
    renderPage(page);
    window.scrollTo(0, 0);
  }
}

function toggleDark() {
  isDark = !isDark;
  const pf = document.querySelector('.pf');
  if (pf) pf.classList.toggle('dark', isDark);
  const toggle = document.querySelector('.dark-toggle');
  if (toggle) toggle.classList.toggle('on', isDark);
  const sunMoon = document.querySelector('.sun-moon');
  if (sunMoon) sunMoon.innerHTML = isDark ? '<i class="fas fa-moon" style="font-size:.75rem"></i>' : '<i class="fas fa-sun" style="font-size:.75rem"></i>';
}

// ── CODE RAIN CANVAS ──

function initCodeRain(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let animId;
  let cols = [];
  const FONT_SIZE = 13;

  function init() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const numCols = Math.max(4, Math.floor(canvas.width / 180));
    cols = Array.from({ length: numCols }, (_, i) => ({
      x: (i / numCols) * canvas.width + 10,
      y: -50 - Math.random() * canvas.height,
      lineIdx: Math.floor(Math.random() * CODE_LINES.length),
      speed: 0.5 + Math.random() * 0.6,
      opacity: 0.32 + Math.random() * 0.15,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${FONT_SIZE}px 'Courier New', monospace`;
    cols.forEach(col => {
      const line = CODE_LINES[col.lineIdx % CODE_LINES.length];
      const color = isDark ? `rgba(160,100,255,${col.opacity})` : `rgba(0,100,255,${col.opacity})`;
      ctx.fillStyle = color;
      ctx.fillText(line, col.x, col.y);
      for (let k = 1; k <= 6; k++) {
        const nextLine = CODE_LINES[(col.lineIdx + k) % CODE_LINES.length];
        const fade = isDark ? `rgba(120,60,220,${col.opacity * (1 - k * 0.12)})` : `rgba(0,80,220,${col.opacity * (1 - k * 0.12)})`;
        ctx.fillStyle = fade;
        ctx.fillText(nextLine, col.x, col.y + k * (FONT_SIZE + 8));
      }
      col.y += col.speed;
      if (col.y > canvas.height + 100) {
        col.y = -80 - Math.random() * 200;
        col.lineIdx = Math.floor(Math.random() * CODE_LINES.length);
        col.opacity = 0.32 + Math.random() * 0.15;
      }
    });
    animId = requestAnimationFrame(draw);
  }

  init();
  draw();
  const ro = new ResizeObserver(init);
  ro.observe(canvas);
  canvas._cleanup = () => { cancelAnimationFrame(animId); ro.disconnect(); };
  return animId;
}

// ── SPLASH PARTICLES ──

function initSplashParticles(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let animId;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();

  const particles = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -(Math.random() * 0.3 + 0.08),
    r: Math.random() * 1.4 + 0.4,
    alpha: Math.random() * 0.4 + 0.05,
    color: Math.random() > 0.5 ? '0,111,255' : '139,61,255',
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.y < -5) { p.y = canvas.height + 5; p.x = Math.random() * canvas.width; }
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(255,255,255,${0.035 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
    }
    animId = requestAnimationFrame(draw);
  }
  draw();
  window.addEventListener('resize', resize);
  canvas._cleanup = () => cancelAnimationFrame(animId);
}

// ── SCROLL REVEAL ──

function initScrollReveal() {
  const els = document.querySelectorAll('.sr, .sr-left, .sr-right, .sr-scale');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// ── NAV ──

function renderNav() {
  const links = ['accueil', 'stages', 'projets', 'certifications', 'veille', 'contact'];
  const nav = document.createElement('nav');
  nav.innerHTML = `
    <button onclick="navigate('splash')" class="nav-logo-btn" style="background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:0">
      <div style="width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg,#006fff,#8b3dff);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,111,255,0.3)">
        <span style="font-family:'Syne',sans-serif;font-weight:800;font-size:.85rem;color:#fff;letter-spacing:-.02em">NH</span>
      </div>
      <span style="font-family:'Syne',sans-serif;font-weight:800;font-size:.88rem;text-transform:uppercase;letter-spacing:.02em;color:var(--nav-text)">
        HADDOU B. <span style="color:#006fff">Nassim</span>
      </span>
    </button>
    <ul class="nav-links">
      ${links.map(l => `
        <li><button onclick="navigate('${l}')" class="${currentPage === l ? 'active' : ''}">${l.charAt(0).toUpperCase() + l.slice(1)}</button></li>
      `).join('')}
      <li><a href="assets/cv-nassim-haddou-benderbal.pdf" target="_blank" rel="noopener" style="text-decoration:none"><button>CV ↗</button></a></li>
      <li style="display:flex;align-items:center;gap:8px">
        <span class="sun-moon" style="font-size:.75rem;color:#aaa">${isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>'}</span>
        <button class="dark-toggle${isDark ? ' on' : ''}" onclick="toggleDark()" aria-label="Basculer mode sombre"></button>
      </li>
    </ul>
  `;
  return nav;
}

function renderFooter() {
  const links = ['accueil', 'stages', 'projets', 'certifications', 'veille', 'contact'];
  const footer = document.createElement('footer');
  footer.innerHTML = `
    <div class="ft-logo">HADDOU B. <span>Nassim</span></div>
    <ul class="ft-links">
      ${links.map(l => `<li><button onclick="navigate('${l}')">${l.charAt(0).toUpperCase() + l.slice(1)}</button></li>`).join('')}
    </ul>
    <p class="ft-copy">© 2026 Nassim Haddou Benderbal · BTS SIO SLAM</p>
  `;
  return footer;
}

// ── SPLASH PAGE ──

function renderSplash() {
  // Inject FontAwesome if not already present
  if (!document.getElementById('fa-cdn')) {
    const fa = document.createElement('link');
    fa.id = 'fa-cdn';
    fa.rel = 'stylesheet';
    fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css';
    document.head.appendChild(fa);
  }
  const wrapper = document.getElementById('root');
  wrapper.innerHTML = '';
  const style = document.getElementById('main-style');
  
  const pf = document.createElement('div');
  pf.className = `pf${isDark ? ' dark' : ''}`;
  pf.style.cssText = 'min-height:100vh;background:#04040a;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center';

  pf.innerHTML = `
    <canvas id="splash-canvas" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
    <div class="blob blob1"></div>
    <div class="blob blob2"></div>
    <div class="splash-content">
      <div class="welcome-tag">
        <span class="welcome-dot"></span>
        Bienvenue sur mon portfolio
      </div>
      <div style="margin-bottom:24px">
        <span class="name-first">Nassim</span>
        <span class="name-last">Haddou B.</span>
      </div>
      <p class="splash-sub">Développeur web en formation · BTS SIO SLAM · Promo 2026</p>
      <button class="cta-btn" onclick="navigate('accueil')">
        <span>Découvrir le portfolio</span>
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="#04040a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 8h10M9 4l4 4-4 4"/>
        </svg>
      </button>
    </div>
  `;

  wrapper.appendChild(pf);
  initSplashParticles(document.getElementById('splash-canvas'));
}

// ── ACCUEIL PAGE ──

function renderAccueil() {
  const tools1 = [
    {name:"PHP",color:"#777BB4"},{name:"Laravel",color:"#FF2D20"},{name:"JavaScript",color:"#F7DF1E"},
    {name:"Python",color:"#3776AB"},{name:"C#",color:"#239120"},{name:"HTML / CSS",color:"#E34F26"},
    {name:"SQL / MySQL",color:"#4479A1"},{name:"Git / GitHub",color:"#181717"},{name:"VS Code",color:"#007ACC"},{name:"Kling AI",color:"#8b3dff"},
  ];
  const tools2 = [
    {name:"HiggsField AI",color:"#ff6b6b"},{name:"Sora",color:"#10a37f"},{name:"Google Veo",color:"#4285F4"},
    {name:"ComfyUI",color:"#e67e22"},{name:"n8n",color:"#ea4b71"},{name:"Leaflet.js",color:"#199900"},
    {name:"Windows Server",color:"#0078D4"},{name:"Cisco",color:"#1BA0D7"},{name:"TCP/IP",color:"#555"},{name:"GLPI",color:"#d64000"},
  ];

  const parcours = [
    {year:"2024",color:"#8b3dff",icon:'<i class="fas fa-graduation-cap"></i>',title:"Baccalauréat STI2D",org:"Lycée Voillaume · Aulnay-sous-Bois",desc:"Obtention du Bac STI2D (Sciences et Technologies de l'Industrie et du Développement Durable), spécialité numérique et informatique."},
    {year:"2024 – 2026",color:"#006fff",icon:'<i class="fas fa-laptop-code"></i>',title:"BTS SIO option SLAM",org:"Lycée Voillaume · Aulnay-sous-Bois",desc:"Formation en développement d'applications et solutions logicielles : PHP, JavaScript, Python, SQL, réseaux et cybersécurité."},
    {year:"Mai – Juin 2025",color:"#059669",icon:'<i class="fas fa-building"></i>',title:"Stage · IFEO Consulting",org:"Aulnay-sous-Bois · 4 semaines",desc:"Interventions terrain chez des clients entreprises : maintenance parc informatique, installation réseau from scratch, gestion de tickets support."},
    {year:"Avril – Juin 2026",color:"#006fff",icon:'<i class="fas fa-rocket"></i>',title:"Stage · GeniusMarket",org:"Boulogne-Billancourt · 6 semaines",desc:"Développement web (géolocalisation EXIF, Leaflet.js) et intégration IA générative (ComfyUI, n8n, Kling AI, Sora) au sein d'une agence digitale."},
  ];

  const cards = [
    {t:"Stages en entreprise",d:"Missions réalisées, contexte professionnel, environnement technique et bilan de chaque expérience.",lbl:"Découvrir mes stages →",cls:"lnk-blue",pg:"stages"},
    {t:"Mes projets",d:"Tous les projets réalisés en stage et en formation — développement web, IA générative, infrastructures réseau et scripts Python.",lbl:"Voir tous les projets →",cls:"lnk-purple",pg:"projets"},
    {t:"Certifications & compétences",d:"Attestations officielles (ANSSI, Cisco NetAcad…) qui valident mes connaissances en réseaux, sécurité et développement.",lbl:"Voir les certifications →",cls:"lnk-purple",pg:"certifications"},
    {t:"Veille technologique",d:"Sujets suivis, outils de veille et synthèse de mes recherches sur l'IA, la cybersécurité et les bonnes pratiques.",lbl:"Consulter ma veille →",cls:"lnk-blue",pg:"veille"},
  ];

  return `
    <div class="fade-in">
      <header class="hero">
        <canvas id="code-rain" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"></canvas>
        <div class="hero-layout">
          <div class="hero-left">
            <span class="badge badge-shine sr">BTS SIO SLAM · Promo 2026</span>
            <h1 class="sr sr-d1">Je conçois des solutions<br><span class="grad">web modernes</span></h1>
            <p class="subtitle sr sr-d2">Étudiant en <strong>BTS SIO option SLAM</strong>, je développe des applications web et métiers en mettant l'accent sur la qualité du code et l'expérience utilisateur.</p>
            <div class="pills sr sr-d3">
              ${['PHP / Laravel','JavaScript','SQL / MySQL','Python'].map(p=>`<span class="pill">${p}</span>`).join('')}
            </div>
            <div class="hero-btns sr sr-d4">
              <button class="btn-dark" onclick="navigate('stages')">Voir mes expériences</button>
              <button class="btn-outline" onclick="navigate('veille')">Ma veille technologique</button>
              <button class="btn-outline" onclick="navigate('contact')" style="display:inline-flex;align-items:center;gap:6px">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" stroke-width="1.8"/><polyline points="22,6 12,13 2,6" stroke="currentColor" stroke-width="1.8"/></svg>
                Me contacter
              </button>
            </div>
            <div class="hero-stats sr sr-d5">
              ${[["2","Stages réalisés"],["5+","Projets académiques"],["2026","Objectif : poste dev"]].map(([n,l])=>`<div><span class="stat-num">${n}</span><span class="stat-lbl">${l}</span></div>`).join('')}
            </div>
          </div>
          <div class="hero-right sr-right">
            <div class="hero-card">
              <div class="avatar">NH</div>
              <p class="card-name">Nassim HADDOU B.</p>
              <p class="card-role">Développeur en formation · BTS SIO SLAM</p>
              <ul class="card-tags">
                <li>Back-end &amp; base de données</li>
                <li>Interfaces web responsives</li>
                <li>Veille IA et cybersécurité</li>
              </ul>
            </div>
          </div>
        </div>
      </header>

      <main class="home-main">
        <section class="container">
          <h2 class="section-title sr">Ce que vous trouverez ici</h2>
          <p class="section-sub sr sr-d1">Un aperçu concret de mon parcours, de mes compétences techniques et de la manière dont je progresse en développement logiciel.</p>
          <div class="grid-3">
            ${cards.map((c,i)=>`
              <div class="card sr sr-d${i+1}">
                <h3>${c.t}</h3>
                <p>${c.d}</p>
                <span class="${c.cls}" onclick="navigate('${c.pg}')" style="cursor:pointer">${c.lbl}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="about-section">
          <div class="about-grid">
            <div class="about-text sr-left">
              <h2>Qui suis-je <span class="grad">?</span></h2>
              <p>Je m'appelle <strong>Nassim Haddou Benderbal</strong>, j'ai 20 ans et je suis en 2ème année de <strong>BTS SIO option SLAM</strong> au Lycée Voillaume. Passionné par le développement web et les nouvelles technologies, je cherche constamment à apprendre et à progresser.</p>
              <p>Durant ma formation, j'ai réalisé deux stages en entreprise qui m'ont permis de travailler sur des projets réels — du développement web avec géolocalisation à l'intégration d'IA générative, jusqu'aux interventions réseau terrain.</p>
              <div class="about-items">
                <div class="about-item">
                  <div class="about-icon" style="background:rgba(0,111,255,0.1)">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2L2 5l6 3 6-3-6-3zM2 8l6 3 6-3M2 11l6 3 6-3" stroke="#006fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </div>
                  <div class="about-item-text"><strong style="color:#006fff">Formation</strong><span>BTS SIO SLAM · Lycée Voillaume</span></div>
                </div>
                <div class="about-item">
                  <div class="about-icon" style="background:rgba(139,61,255,0.1)">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1.5C5.5 1.5 3.5 3.5 3.5 6c0 3.5 4.5 8.5 4.5 8.5s4.5-5 4.5-8.5c0-2.5-2-4.5-4.5-4.5z" stroke="#8b3dff" stroke-width="1.5"/><circle cx="8" cy="6" r="1.5" stroke="#8b3dff" stroke-width="1.5"/></svg>
                  </div>
                  <div class="about-item-text"><strong style="color:#8b3dff">Localisation</strong><span>Seine-Saint-Denis (93), Île-de-France</span></div>
                </div>
                <div class="about-item">
                  <div class="about-icon" style="background:rgba(5,150,105,0.1)">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#059669" stroke-width="1.5"/><circle cx="8" cy="8" r="2.5" stroke="#059669" stroke-width="1.5"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="#059669" stroke-width="1.5" stroke-linecap="round"/></svg>
                  </div>
                  <div class="about-item-text"><strong style="color:#059669">Objectif</strong><span>Poste développeur · Alternance ou CDI 2026</span></div>
                </div>
              </div>
            </div>
            <div class="about-card-wrap sr-right">
              ${[
                {num:"2",lbl:"Stages en entreprise",bg:"rgba(0,111,255,0.08)",color:"#006fff"},
                {num:"7+",lbl:"Certifications obtenues",bg:"rgba(139,61,255,0.08)",color:"#8b3dff"},
                {num:"PIX",lbl:"Niveau Indépendant 1 · 356 pts",bg:"rgba(124,58,237,0.08)",color:"#7c3aed"},
                {num:"2026",lbl:"Diplôme BTS SIO SLAM en cours",bg:"rgba(5,150,105,0.08)",color:"#059669"},
              ].map(s=>`
                <div class="about-stat-card">
                  <div class="about-stat-icon" style="background:${s.bg}"></div>
                  <div>
                    <div class="about-stat-num" style="color:${s.color}">${s.num}</div>
                    <div class="about-stat-lbl">${s.lbl}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <section style="padding:60px 6% 20px">
          <div class="container" style="padding-bottom:0">
            <h2 class="section-title sr" style="text-align:center">Mon parcours</h2>
            <p class="section-sub sr sr-d1" style="text-align:center;margin:0 auto 48px">De la terminale au monde professionnel — mon chemin jusqu'ici.</p>
            <div style="position:relative;max-width:700px;margin:0 auto">
              <div style="position:absolute;left:28px;top:0;bottom:0;width:2px;background:linear-gradient(to bottom,#006fff,#8b3dff,#059669);border-radius:2px"></div>
              ${parcours.map((item,i)=>`
                <div class="sr sr-d${i+1}" style="display:flex;gap:24px;margin-bottom:36px;position:relative">
                  <div style="width:56px;height:56px;border-radius:50%;background:var(--card-bg);border:2px solid ${item.color};display:flex;align-items:center;justify-content:center;font-size:1.1rem;color:${item.color};flex-shrink:0;z-index:1">
                    ${item.icon}
                  </div>
                  <div class="card" style="flex:1;padding:18px 22px;border-left:3px solid ${item.color}">
                    <span style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:${item.color};display:block;margin-bottom:6px">${item.year}</span>
                    <h3 style="font-family:'Syne',sans-serif;font-size:1rem;font-weight:800;margin-bottom:4px">${item.title}</h3>
                    <p style="font-size:.8rem;color:#888;margin-bottom:10px">${item.org}</p>
                    <p style="font-size:.87rem;color:#555;line-height:1.65">${item.desc}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <section style="padding:60px 6% 20px">
          <div class="container" style="padding-bottom:0">
            <h2 class="section-title sr" style="text-align:center">Mes Objectifs <span class="grad">&amp; Vision</span></h2>
            <p class="section-sub sr sr-d1" style="text-align:center;margin:0 auto 52px">Une trajectoire claire, une ambition définie — construire une carrière à l'intersection de la technique et du management.</p>

            <!-- Spécialisation -->
            <div class="card sr sr-d1" style="max-width:780px;margin:0 auto 20px;padding:24px 28px;border-left:3px solid #006fff;display:flex;align-items:flex-start;gap:20px">
              <div style="flex-shrink:0;width:44px;height:44px;border-radius:12px;background:rgba(0,111,255,0.1);display:flex;align-items:center;justify-content:center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#006fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div>
                <p style="font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#006fff;margin-bottom:5px">Spécialisation visée</p>
                <h3 style="font-family:'Syne',sans-serif;font-size:1.05rem;font-weight:800;margin-bottom:6px;color:var(--text)">Cybersécurité</h3>
                <p style="font-size:.87rem;color:var(--sub-text);line-height:1.7">Protection des systèmes, analyse des menaces, durcissement d'infrastructures — un domaine qui exige rigueur technique et veille permanente, deux choses qui me définissent.</p>
              </div>
            </div>

            <!-- Ambition -->
            <div class="card sr sr-d2" style="max-width:780px;margin:0 auto 48px;padding:24px 28px;border-left:3px solid #8b3dff;display:flex;align-items:flex-start;gap:20px">
              <div style="flex-shrink:0;width:44px;height:44px;border-radius:12px;background:rgba(139,61,255,0.1);display:flex;align-items:center;justify-content:center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b3dff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <p style="font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#8b3dff;margin-bottom:5px">Ambition professionnelle</p>
                <h3 style="font-family:'Syne',sans-serif;font-size:1.05rem;font-weight:800;margin-bottom:6px;color:var(--text)">Chef de Projet en Cybersécurité</h3>
                <p style="font-size:.87rem;color:var(--sub-text);line-height:1.7">Ce qui me passionne, c'est précisément l'alliance entre la <strong style="color:var(--text)">technique pure</strong> et le <strong style="color:var(--text)">contact humain</strong>. Piloter des équipes, coordonner des audits, traduire des enjeux complexes en décisions claires — c'est là que je veux opérer.</p>
              </div>
            </div>

            <!-- Timeline parcours visé -->
            <div class="sr sr-d3" style="max-width:780px;margin:0 auto">
              <p style="font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--sub-text);margin-bottom:28px;text-align:center">Parcours visé</p>
              <div class="vision-grid" style="display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:center;gap:0">

                <!-- Étape 1 : Licence -->
                <div style="text-align:center;padding:20px 16px;background:var(--card-bg);border:1px solid rgba(0,111,255,0.25);border-radius:16px;position:relative">
                  <div style="width:40px;height:40px;border-radius:10px;background:rgba(0,111,255,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#006fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                    </svg>
                  </div>
                  <p style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#006fff;margin-bottom:4px">Prochaine étape</p>
                  <p style="font-family:'Syne',sans-serif;font-size:.9rem;font-weight:800;color:var(--text);margin-bottom:4px">Licence Pro</p>
                  <p style="font-size:.75rem;color:var(--sub-text);line-height:1.5">En alternance · Expérience terrain en entreprise</p>
                </div>

                <!-- Flèche -->
                <div class="vision-arrow" style="padding:0 12px;display:flex;align-items:center;justify-content:center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                  </svg>
                </div>

                <!-- Étape 2 : Master -->
                <div style="text-align:center;padding:20px 16px;background:var(--card-bg);border:1px solid rgba(139,61,255,0.25);border-radius:16px">
                  <div style="width:40px;height:40px;border-radius:10px;background:rgba(139,61,255,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b3dff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
                    </svg>
                  </div>
                  <p style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#8b3dff;margin-bottom:4px">Objectif intermédiaire</p>
                  <p style="font-family:'Syne',sans-serif;font-size:.9rem;font-weight:800;color:var(--text);margin-bottom:4px">Master</p>
                  <p style="font-size:.75rem;color:var(--sub-text);line-height:1.5">Compétences managériales & techniques validées</p>
                </div>

                <!-- Flèche -->
                <div class="vision-arrow" style="padding:0 12px;display:flex;align-items:center;justify-content:center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                  </svg>
                </div>

                <!-- Étape 3 : Chef de Projet -->
                <div style="text-align:center;padding:20px 16px;background:linear-gradient(135deg,rgba(0,111,255,0.07),rgba(139,61,255,0.07));border:1px solid rgba(139,61,255,0.35);border-radius:16px;position:relative">
                  <div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,rgba(0,111,255,0.15),rgba(139,61,255,0.15));display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b3dff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  </div>
                  <p style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;background:linear-gradient(90deg,#006fff,#8b3dff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:4px">Objectif final</p>
                  <p style="font-family:'Syne',sans-serif;font-size:.9rem;font-weight:800;color:var(--text);margin-bottom:4px">Chef de Projet Cyber</p>
                  <p style="font-size:.75rem;color:var(--sub-text);line-height:1.5">Piloter, protéger, décider</p>
                </div>

              </div>
            </div>
          </div>
        </section>

        <section style="padding:60px 0 40px">
          <div class="container" style="padding-bottom:0">
            <h2 class="section-title sr" style="text-align:center">Technologies & outils maîtrisés</h2>
            <p class="section-sub sr sr-d1" style="text-align:center;margin:0 auto 36px">Langages, frameworks, outils IA et environnements utilisés en formation et en stage.</p>
          </div>
          ${[tools1, tools2].map((row,ri)=>`
            <div class="carousel-wrap" style="margin-bottom:${ri===0?'14px':'0'}">
              <div class="carousel-track" style="animation-direction:${ri===1?'reverse':'normal'}">
                ${[...row,...row,...row,...row].map(t=>`
                  <div class="tool-chip">
                    <span class="tool-dot" style="background:${t.color}"></span>
                    ${t.name}
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </section>
      </main>
    </div>
  `;
}

// ── STAGES PAGE ──

function renderStages() {
  return `
    <div class="fade-in">
      <header class="page-header">
        <canvas id="code-rain" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"></canvas>
        <div class="container">
          <h1 class="sr">Parcours professionnel.</h1>
          <p class="subtitle sr sr-d1">Mes expériences en entreprise durant le BTS SIO — cliquez sur un stage pour voir le détail complet des missions, outils et projets.</p>
        </div>
      </header>
      <main class="stages-page">
        <section class="container">
          <div class="stage-intro sr">
            <span class="badge badge-shine">BTS SIO SLAM · Stages en entreprise</span>
            <p>Chaque stage m'a permis d'appliquer concrètement ce que j'apprends en cours au sein d'équipes réelles.</p>
          </div>
          <div class="timeline sr sr-d1">
            <div class="stage-list">
              ${STAGES_DATA.map((s,i)=>{
                const logo = getLogo(s.logoKey);
                return `
                  <article onclick="openStageModal(${i})" style="cursor:pointer" class="stage-card card sr sr-d${i+1}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start">
                      <span class="tag ${s.tag}">${s.tagLbl}</span>
                      <span style="font-size:.75rem;color:#aaa;font-weight:500;display:flex;align-items:center;gap:4px">
                        Voir le détail
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="#aaa" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      </span>
                    </div>
                    <div class="stage-hd">
                      <div class="stage-logo-box" style="background:${s.logoBg||s.color}">
                        ${logo ? `<img src="${logo}" alt="${s.company}" style="width:100%;height:100%;object-fit:contain">` : s.company.substring(0,2)}
                      </div>
                      <div>
                        <p class="s-company">${s.company} · ${s.location}</p>
                        <p class="s-period">${s.period}</p>
                      </div>
                    </div>
                    <p class="s-mission">${s.summary}</p>
                    <ul class="s-stack">${s.stack.slice(0,5).map(t=>`<li>${t}</li>`).join('')}${s.stack.length>5?`<li>+${s.stack.length-5}</li>`:''}</ul>
                    <div style="display:flex;align-items:center;gap:8px;margin-top:8px;padding:10px 14px;background:${s.color}08;border-radius:10px;border:1px dashed ${s.color}30">
                      <span style="font-size:.8rem;color:${s.color};font-weight:600">Cliquer pour voir le détail du stage</span>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      </main>
    </div>
    <div id="stage-modal-container"></div>
  `;
}

function openStageModal(idx) {
  const s = STAGES_DATA[idx];
  let activeProject = 0;

  function renderModal() {
    const proj = s.projects[activeProject];
    const logoUrl = getLogo(s.logoKey);
    const projLogoUrl = getLogo(proj.logoKey);
    document.getElementById('stage-modal-container').innerHTML = `
      <div onclick="closeStageModal()" style="position:fixed;inset:0;background:rgba(4,4,10,0.7);backdrop-filter:blur(8px);z-index:999;display:flex;align-items:center;justify-content:center;padding:12px;animation:pfFadeIn .25s ease">
        <div onclick="event.stopPropagation()" style="background:var(--card-bg);border-radius:20px;width:100%;max-width:820px;max-height:92vh;overflow-y:auto;box-shadow:0 40px 100px rgba(0,0,0,0.25);animation:pfSlideUp .35s cubic-bezier(.22,1,.36,1)">
          <div style="background:linear-gradient(135deg,${s.color}15,${s.color}05);border-bottom:1px solid var(--border);padding:20px 20px 18px;border-radius:20px 20px 0 0;position:relative">
            <button onclick="closeStageModal()" style="position:absolute;top:14px;right:14px;background:var(--light-grey);border:none;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:.85rem;display:flex;align-items:center;justify-content:center;color:var(--sub-text)"><i class="fas fa-times"></i></button>
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
              <div style="width:52px;height:52px;border-radius:12px;background:${s.logoBg||s.color};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:1rem;flex-shrink:0;padding:6px">
                ${logoUrl ? `<img src="${logoUrl}" alt="${s.company}" style="width:100%;height:100%;object-fit:contain">` : s.company.substring(0,2)}
              </div>
              <div>
                <span style="display:inline-block;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;padding:3px 10px;border-radius:999px;background:${s.color}15;color:${s.color};margin-bottom:5px">${s.tagLbl}</span>
                <h2 style="font-family:Syne,sans-serif;font-size:clamp(1.1rem,4vw,1.4rem);font-weight:800;letter-spacing:-.02em;color:var(--text)">${s.company} <span style="color:var(--sub-text);font-weight:400;font-size:.9rem">· ${s.location}</span></h2>
                <p style="font-size:.82rem;color:var(--sub-text);margin-top:2px">${s.period}</p>
              </div>
            </div>
            <p style="color:var(--sub-text);font-size:.9rem;line-height:1.7">${s.summary}</p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:14px">
              ${s.stack.map(t=>`<span style="font-size:.72rem;padding:4px 11px;border-radius:999px;background:var(--light-grey);border:1px solid var(--border);font-weight:600;color:var(--sub-text)">${t}</span>`).join('')}
            </div>
          </div>
          <div style="padding:20px 20px 28px">
            ${s.projects.length > 1 ? `
              <div style="display:flex;gap:8px;margin-bottom:24px">
                ${s.projects.map((p,i)=>{
                  const pLogo = getLogo(p.logoKey);
                  return `<button onclick="switchProject(${idx},${i})" style="padding:8px 16px;border-radius:999px;border:1.5px solid ${i===activeProject?s.color:'var(--border)'};background:${i===activeProject?s.color+'18':'var(--light-grey)'};color:${i===activeProject?s.color:'var(--sub-text)'};font-family:Inter,sans-serif;font-size:.82rem;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
                    ${pLogo?`<img src="${pLogo}" alt="" style="width:18px;height:18px;object-fit:contain;border-radius:4px;background:${p.logoBg}">`:''}
                    ${p.name.split('–')[0].trim()}
                  </button>`;
                }).join('')}
              </div>
            ` : ''}
            <div style="animation:pfFadeIn .3s ease">
              <div style="background:${proj.color}08;border:1px solid ${proj.color}20;border-radius:16px;padding:16px 20px;margin-bottom:20px">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
                  ${projLogoUrl?`<img src="${projLogoUrl}" alt="${proj.name}" style="width:40px;height:40px;object-fit:contain;border-radius:10px;background:${proj.logoBg};padding:4px;flex-shrink:0">`:''}
                  <h3 style="font-family:Syne,sans-serif;font-size:1rem;font-weight:700;color:var(--text)">${proj.name}</h3>
                </div>
                <p style="font-size:.88rem;color:var(--sub-text);line-height:1.68">${proj.context}</p>
              </div>
              <h4 style="font-family:Syne,sans-serif;font-size:.9rem;font-weight:700;margin-bottom:12px;color:var(--sub-text)">Missions réalisées</h4>
              <ul style="list-style:none;display:flex;flex-direction:column;gap:8px;margin-bottom:20px">
                ${proj.missions.map((m,i)=>`
                  <li style="display:flex;gap:10px;font-size:.88rem;color:var(--text);line-height:1.65">
                    <span style="width:20px;height:20px;border-radius:6px;background:${proj.color}15;color:${proj.color};font-weight:700;font-size:.7rem;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px">${i+1}</span>
                    ${m}
                  </li>
                `).join('')}
              </ul>
              <h4 style="font-size:.9rem;font-weight:700;margin-bottom:12px;color:var(--sub-text)">Outils & technologies</h4>
              <div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:20px">
                ${proj.tools.map(t=>`<span style="font-size:.78rem;padding:5px 13px;border-radius:999px;background:${proj.color}10;border:1px solid ${proj.color}25;font-weight:600;color:${proj.color}">${t}</span>`).join('')}
              </div>
              <div style="background:var(--light-grey);border-radius:12px;padding:14px 16px;border-left:3px solid ${proj.color}">
                <p style="font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:${proj.color};margin-bottom:5px">Résultat</p>
                <p style="font-size:.88rem;color:var(--text);line-height:1.65">${proj.result}</p>
              </div>
              ${proj.screenshots && proj.screenshots.length ? `
                <div style="margin-top:20px">
                  <p style="font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--sub-text);margin-bottom:12px">Captures d'écran</p>
                  <div style="display:flex;flex-direction:column;gap:12px">
                    ${proj.screenshots.map((src,i)=>`
                      <div style="border-radius:12px;overflow:hidden;border:1px solid var(--border);cursor:pointer" onclick="window.open('${src}','_blank')">
                        <img src="${src}" alt="Screenshot ${i+1}" style="width:100%;display:block;object-fit:cover;transition:transform .3s" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
            <div style="margin-top:24px;background:linear-gradient(135deg,rgba(0,111,255,0.06),rgba(139,61,255,0.04));border-radius:14px;padding:16px 20px;border:1px solid rgba(0,111,255,0.1)">
              <p style="font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#006fff;margin-bottom:6px">Bilan du stage</p>
              <p style="font-size:.88rem;color:var(--text);line-height:1.7">${s.bilan}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window._stageModalActive = idx;
  window._stageModalProject = 0;
  renderModal();

  window.switchProject = (stageIdx, projIdx) => {
    activeProject = projIdx;
    renderModal();
  };
}

window.closeStageModal = function() {
  document.getElementById('stage-modal-container').innerHTML = '';
};

// ── PROJETS PAGE ──

function renderProjets() {
  const tagColors = {
    "tag-blue": {bg:"rgba(0,111,255,0.08)",color:"#006fff",border:"rgba(0,111,255,0.15)"},
    "tag-purple": {bg:"rgba(139,61,255,0.08)",color:"#8b3dff",border:"rgba(139,61,255,0.15)"},
    "tag-green": {bg:"rgba(5,150,105,0.08)",color:"#059669",border:"rgba(5,150,105,0.15)"},
    "tag-orange": {bg:"rgba(217,119,6,0.09)",color:"#d97706",border:"rgba(217,119,6,0.15)"},
  };

  return `
    <div class="fade-in">
      <div class="page-header">
        <canvas id="code-rain" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"></canvas>
        <div class="container" style="padding-bottom:0">
          <span class="badge badge-shine">Portfolio · Projets réalisés</span>
          <h1 style="margin-top:16px">Mes Projets</h1>
          <p class="subtitle">Tous les projets que j'ai réalisés en stage et en formation — du développement web à l'intégration IA, en passant par les infrastructures réseau.</p>
        </div>
      </div>
      <div class="container" style="padding-top:40px">

        <!-- ── TABLEAU DE SYNTHÈSE E5 ── -->
        <div class="card sr" style="border-left:4px solid #006fff;padding:20px 24px;margin-bottom:36px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;background:linear-gradient(135deg,rgba(0,111,255,0.04),transparent)">
          <div style="display:flex;align-items:center;gap:14px">
            <div style="width:44px;height:44px;border-radius:12px;background:rgba(0,111,255,0.1);display:flex;align-items:center;justify-content:center;color:#006fff;font-size:1.1rem;flex-shrink:0">
              <i class="fas fa-file-alt"></i>
            </div>
            <div>
              <p style="font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#006fff;margin-bottom:3px">BTS SIO · Épreuve E5</p>
              <h3 style="font-size:.95rem;font-weight:800;margin:0;color:var(--text)">Tableau de synthèse des réalisations professionnelles</h3>
              <p style="font-size:.78rem;color:#888;margin-top:2px">Candidat n° 02248123847 · Session 2026 · Option SLAM</p>
            </div>
          </div>
          <a href="assets/tableau-synthese-e5.pdf" target="_blank" rel="noopener" style="text-decoration:none;flex-shrink:0">
            <button style="display:inline-flex;align-items:center;gap:8px;padding:10px 20px;background:linear-gradient(135deg,#006fff,#8b3dff);color:#fff;border:none;border-radius:999px;font-family:'Syne',sans-serif;font-weight:700;font-size:.82rem;cursor:pointer;box-shadow:0 4px 14px rgba(0,111,255,0.25)">
              <i class="fas fa-download"></i>
              Télécharger le tableau
            </button>
          </a>
        </div>

        <div class="sr" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:36px">
          ${["Tous","Stage GeniusMarket","Stage IFEO","Projet académique"].map(f=>`<span class="pill" style="padding:6px 16px;font-weight:600;font-size:.8rem">${f}</span>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px">
          ${PROJECTS.map((p,i)=>{
            const tc = tagColors[p.tag] || tagColors['tag-blue'];
            return `
              <div class="card sr sr-d${(i%4)+1}" style="display:flex;flex-direction:column;cursor:pointer;border-top:3px solid ${p.color};padding-top:20px" onclick="openProjectModal(${i})">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
                  <div style="width:46px;height:46px;border-radius:12px;background:${p.color}15;border:1.5px solid ${p.color}30;display:flex;align-items:center;justify-content:center;font-size:1.1rem;color:${p.color};flex-shrink:0">${p.icon}</div>
                  <div>
                    <span style="display:inline-block;font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.07em;background:${p.color}18;color:${p.color};border:1px solid ${p.color}35;padding:2px 8px;border-radius:999px;margin-bottom:4px">${p.tagLbl}</span>
                    <p style="font-size:.75rem;color:#888;margin:0">${p.company} · ${p.period}</p>
                  </div>
                </div>
                <h3 style="font-size:1rem;font-weight:800;margin-bottom:8px;line-height:1.3">${p.title}</h3>
                <p style="color:#666;font-size:.88rem;line-height:1.65;flex:1;margin-bottom:16px">${p.summary}</p>
                <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:16px">
                  ${p.stack.map(s=>`<span style="padding:3px 9px;border-radius:999px;background:var(--light-grey);border:1px solid var(--border);font-size:.72rem;font-weight:600;color:#555">${s}</span>`).join('')}
                </div>
                <button style="background:none;border:none;padding:0;cursor:pointer;color:${p.color};font-weight:700;font-size:.84rem;display:inline-flex;align-items:center;gap:5px;font-family:'Inter',sans-serif;align-self:flex-start">
                  Voir les détails
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div id="project-modal-container"></div>
    </div>
  `;
}

window.openProjectModal = function(idx) {
  const p = PROJECTS[idx];
  document.getElementById('project-modal-container').innerHTML = `
    <div onclick="closeProjectModal()" style="position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,0.6);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:24px 16px;animation:pfFadeIn .2s ease">
      <div onclick="event.stopPropagation()" style="background:var(--card-bg);border-radius:20px;width:100%;max-width:580px;max-height:88vh;overflow:hidden;display:flex;flex-direction:column;animation:pfSlideUp .3s cubic-bezier(.22,1,.36,1);box-shadow:0 32px 80px rgba(0,0,0,0.28)">
        <div style="padding:24px 28px 20px;border-bottom:1px solid var(--border);display:flex;align-items:flex-start;justify-content:space-between;gap:16px">
          <div style="display:flex;align-items:center;gap:14px">
            <div style="width:52px;height:52px;border-radius:14px;background:${p.color}15;border:2px solid ${p.color}30;display:flex;align-items:center;justify-content:center;font-size:1.2rem;color:${p.color};flex-shrink:0">${p.icon}</div>
            <div>
              <p style="font-size:.75rem;color:#888;margin-bottom:4px">${p.company} · ${p.period}</p>
              <h2 style="font-family:'Syne',sans-serif;font-size:1.15rem;font-weight:800;color:var(--text)">${p.title}</h2>
            </div>
          </div>
          <button onclick="closeProjectModal()" style="width:36px;height:36px;border-radius:50%;border:none;background:var(--light-grey);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.9rem;flex-shrink:0;color:var(--text)"><i class="fas fa-times"></i></button>
        </div>
        <div style="padding:24px 28px;overflow-y:auto;flex:1">
          <p style="color:#666;font-size:.9rem;line-height:1.7;margin-bottom:22px">${p.summary}</p>
          <p style="font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#888;margin-bottom:10px">Stack utilisé</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:24px">
            ${p.stack.map(s=>`<span style="padding:4px 11px;border-radius:999px;background:var(--light-grey);border:1px solid var(--border);font-size:.78rem;font-weight:600;color:var(--text)">${s}</span>`).join('')}
          </div>
          <p style="font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#888;margin-bottom:12px">Missions réalisées</p>
          <ul style="list-style:none;display:flex;flex-direction:column;gap:10px;margin-bottom:24px;padding:0">
            ${p.points.map((pt,i)=>`
              <li style="display:flex;gap:10px;align-items:flex-start;color:var(--text);font-size:.88rem;line-height:1.6">
                <span style="width:20px;height:20px;border-radius:50%;background:${p.color}15;border:1.5px solid ${p.color}40;display:flex;align-items:center;justify-content:center;font-size:.65rem;font-weight:800;color:${p.color};flex-shrink:0;margin-top:1px">${i+1}</span>
                ${pt}
              </li>
            `).join('')}
          </ul>
          <div style="background:${p.color}08;border-radius:12px;padding:16px 18px;border-left:3px solid ${p.color};margin-bottom:${p.screenshots && p.screenshots.length ? '24px' : '0'}">
            <p style="font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:${p.color};margin-bottom:6px">Résultat / Impact</p>
            <p style="font-size:.88rem;color:var(--sub-text);line-height:1.65">${p.result}</p>
          </div>
          ${p.screenshots && p.screenshots.length ? `
            <p style="font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#888;margin-bottom:12px">Captures d'écran</p>
            <div style="display:flex;flex-direction:column;gap:12px">
              ${p.screenshots.map((src, i) => `
                <div style="border-radius:12px;overflow:hidden;border:1px solid var(--border);cursor:pointer" onclick="window.open('${src}','_blank')">
                  <img src="${src}" alt="Screenshot ${i+1}" style="width:100%;display:block;object-fit:cover;transition:transform .3s" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
};

window.closeProjectModal = function() {
  document.getElementById('project-modal-container').innerHTML = '';
};

// ── CERTIFICATIONS PAGE ──

function renderCertifications() {
  const rgpdModules = [1,2,3,4,5].map(n => ({
    title: `Atelier RGPD – Module ${n}`,
    desc: [
      "Sensibilisation au RGPD : droits des utilisateurs, obligations des organisations et bonnes pratiques.",
      "Mise en conformité, registres de traitement, sécurité des données et responsabilités des acteurs.",
      "Analyse de cas concrets, gestion des incidents, mesures organisationnelles et techniques.",
      "Validation des acquis : responsabilité, conformité continue, intégration de la protection des données.",
      "Synthèse finale : démarche RGPD complète et bonnes pratiques pour les projets informatiques."
    ][n-1]
  }));

  const pixLogo = getLogo('PIX_LOGO');
  const rgpdLogo = getLogo('RGPD_LOGO');
  const anssiLogo = getLogo('ANSSI_LOGO');

  // SVG logos monochrome inline
  const svgLogos = {
    html: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z"/></svg>`,
    css: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z"/></svg>`,
    php: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 5.623c-6.628 0-12 2.879-12 6.43 0 3.55 5.372 6.43 12 6.43s12-2.88 12-6.43c0-3.551-5.372-6.43-12-6.43zm-2.34 8.604H8.347l.451-2.264H7.33l-.452 2.264H5.567l1.106-5.548h1.31l-.405 2.023h1.468l.405-2.023h1.312l-1.104 5.548zm5.185-5.548l-.26 1.304h1.164c.836 0 1.46.37 1.46 1.206 0 .884-.624 1.52-1.46 1.52h-1.164l-.26 1.518h-1.31l1.103-5.548h.727zm-.386 2.637l-.246 1.248h.836c.364 0 .727-.18.727-.636 0-.43-.363-.612-.727-.612h-.59zm-3.822-2.637l-1.104 5.548H8.22l1.105-5.548h1.312z"/></svg>`,
    js: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z"/></svg>`,
    angular: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M9.931 12.645h4.138l-2.07-4.908m0-7.737L.68 3.982l1.726 14.771L12 24l9.586-5.242L23.308 3.982 11.999.0zm7.064 18.31h-2.717l-1.224-3.068H8.868l-1.224 3.068H4.931l7.06-16.86 7.004 16.86z"/></svg>`,
    csharp: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.109c-3.92 0-7.109-3.189-7.109-7.109S8.08 4.891 12 4.891a7.133 7.133 0 016.156 3.552l-3.076 1.781A3.567 3.567 0 0012 8.445c-1.96 0-3.554 1.595-3.554 3.555S10.04 15.555 12 15.555a3.57 3.57 0 003.08-1.778l3.077 1.78A7.135 7.135 0 0112 19.109zm7.109-6.714h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z"/></svg>`,
    python: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.83l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.23l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.24l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05 1.07.13zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09-.33.22zM21.1 6.11l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.04zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08-.33.23z"/></svg>`,
    sql: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.35 6 2s-2.13 2-6 2-6-1.35-6-2 2.13-2 6-2zm6 12c0 .65-2.13 2-6 2s-6-1.35-6-2v-2.23C7.61 15.58 9.72 16 12 16s4.39-.42 6-1.23V17zm0-5c0 .65-2.13 2-6 2s-6-1.35-6-2v-2.23C7.61 10.58 9.72 11 12 11s4.39-.42 6-1.23V12z"/></svg>`,
    sqlserver: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 2C6.477 2 2 4.239 2 7v10c0 2.761 4.477 5 10 5s10-2.239 10-5V7c0-2.761-4.477-5-10-5zm0 2c4.418 0 8 1.343 8 3s-3.582 3-8 3-8-1.343-8-3 3.582-3 8-3zm8 13c0 1.657-3.582 3-8 3s-8-1.343-8-3v-2.17C5.516 15.663 8.591 16.5 12 16.5s6.484-.837 8-2.17V17zm0-5c0 1.657-3.582 3-8 3s-8-1.343-8-3v-2.17C5.516 10.663 8.591 11.5 12 11.5s6.484-.837 8-2.17V12z"/></svg>`,
    fr: `<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`,
  };

  const skillBlocks = [
    {
      title: 'Développement Web',
      color: '#006fff',
      icon: '<i class="fas fa-code"></i>',
      skills: [
        { name: 'HTML / CSS', pct: 65, logo: svgLogos.html + svgLogos.css },
        { name: 'PHP', pct: 40, logo: svgLogos.php },
        { name: 'JavaScript', pct: 15, logo: svgLogos.js },
        { name: 'Angular / TypeScript', pct: 15, logo: svgLogos.angular },
      ]
    },
    {
      title: 'Développement Logiciel',
      color: '#8b3dff',
      icon: '<i class="fas fa-terminal"></i>',
      skills: [
        { name: 'C# — Windows Forms', pct: 45, logo: svgLogos.csharp },
        { name: 'Python', pct: 15, logo: svgLogos.python },
      ]
    },
    {
      title: 'Bases de données',
      color: '#059669',
      icon: '<i class="fas fa-database"></i>',
      skills: [
        { name: 'SQL / MySQL', pct: 55, logo: svgLogos.sql },
        { name: 'SQL Server', pct: 50, logo: svgLogos.sqlserver },
      ]
    },
    {
      title: 'Langues',
      color: '#f59e0b',
      icon: '<i class="fas fa-language"></i>',
      skills: [
        { name: 'Français', pct: 100, logo: svgLogos.fr, tag: 'Natif' },
        { name: 'Anglais / Espagnol / Arabe', pct: 35, logo: svgLogos.fr, tag: 'Scolaire' },
      ]
    },
  ];

  return `
    <style>
      @keyframes fillBar {
        from { width: 0; }
        to { width: var(--target-w); }
      }
      .skill-bar-fill {
        animation: fillBar 1.1s cubic-bezier(.4,0,.2,1) both;
        animation-delay: var(--delay, 0.1s);
      }
      .skill-block-card { transition: border-color .25s, box-shadow .25s; }
      .skill-block-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.08); }
    </style>

    <div class="fade-in">
      <header class="page-header">
        <canvas id="code-rain" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"></canvas>
        <div class="container">
          <h1 class="sr">Compétences & Certifications.</h1>
          <p class="subtitle sr sr-d1">Niveaux techniques acquis en formation et en stage, complétés par des certifications officielles reconnues.</p>
        </div>
      </header>
      <main class="certs-page">
        <section class="container">

          <!-- ── BLOCS COMPÉTENCES TECHNIQUES ── -->
          <section class="certs-section">
            <div class="section-head sr">
              <h2>Compétences techniques</h2>
              <p>Niveaux estimés d'après la pratique en BTS SIO SLAM et lors des stages en entreprise.</p>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px">
              ${skillBlocks.map((block, bi) => `
                <div class="card skill-block-card sr sr-d${bi+1}" style="border-top:3px solid ${block.color};padding:24px 24px 20px">
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
                    <div style="width:36px;height:36px;border-radius:10px;background:${block.color}12;border:1px solid ${block.color}25;display:flex;align-items:center;justify-content:center;color:${block.color};font-size:.9rem">
                      ${block.icon}
                    </div>
                    <h3 style="font-family:'Syne',sans-serif;font-size:.95rem;font-weight:800;color:var(--text);margin:0">${block.title}</h3>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:16px">
                    ${block.skills.map((sk, si) => `
                      <div>
                        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:7px">
                          <div style="display:flex;align-items:center;gap:7px">
                            <span style="color:${block.color};opacity:.85;display:flex;align-items:center">${sk.logo}</span>
                            <span style="font-size:.82rem;font-weight:600;color:var(--text)">${sk.name}</span>
                            ${sk.tag ? `<span style="font-size:.65rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px 7px;border-radius:999px;background:${block.color}12;color:${block.color};border:1px solid ${block.color}20">${sk.tag}</span>` : ''}
                          </div>
                          <span style="font-size:.78rem;font-weight:700;color:${block.color};font-variant-numeric:tabular-nums">${sk.pct}%</span>
                        </div>
                        <div style="height:3px;border-radius:999px;background:var(--border);overflow:hidden">
                          <div class="skill-bar-fill" style="height:100%;border-radius:999px;background:linear-gradient(90deg,${block.color},${block.color}99);--target-w:${sk.pct}%;width:${sk.pct}%;--delay:${(bi * 0.15 + si * 0.08 + 0.2).toFixed(2)}s"></div>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- ── SÉPARATEUR ── -->
          <div class="sr" style="display:flex;align-items:center;gap:16px;margin:8px 0">
            <div style="flex:1;height:1px;background:var(--border)"></div>
            <span style="font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#aaa">Certifications officielles</span>
            <div style="flex:1;height:1px;background:var(--border)"></div>
          </div>

          <!-- ── CERTIFICATIONS PIX ── -->
          <section class="certs-section">
            <div class="section-head sr"><h2>Compétences numériques</h2><p>Certification officielle PIX délivrée par le GIP Pix, reconnue par France Compétences.</p></div>
            <div class="grid-3 cert-grid">
              <article class="card cert-card sr sr-d1" style="border-top:3px solid #7c3aed">
                <div class="cert-top">
                  <span class="cert-prov" style="background:rgba(124,58,237,0.08);color:#7c3aed">GIP Pix · 2026</span>
                  <span class="cert-ok">Obtenue</span>
                </div>
                <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
                  <div style="flex-shrink:0;width:64px;height:64px;border-radius:14px;background:#000;border:1px solid rgba(0,0,0,0.1);display:flex;align-items:center;justify-content:center;padding:6px">
                    ${pixLogo ? `<img src="${pixLogo}" alt="PIX" style="width:100%;object-fit:contain">` : '<strong style="color:#7c3aed">PIX</strong>'}
                  </div>
                  <div>
                    <h3 style="margin-bottom:4px">Certification Pix</h3>
                    <span style="display:inline-block;font-size:.72rem;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(124,58,237,0.1);color:#7c3aed">Niveau Indépendant 1</span>
                    <div style="font-size:.8rem;font-weight:700;color:#7c3aed;margin-top:4px">356 <span style="color:#aaa;font-weight:400">/ 895 PIX</span></div>
                  </div>
                </div>
                <p class="cert-desc">Pratiques numériques en autonomie : recherche web approfondie, outils collaboratifs, logiciels courants, sécurité numérique.</p>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
                  <div style="flex:1;height:3px;border-radius:999px;background:var(--border);overflow:hidden">
                    <div class="skill-bar-fill" style="width:40%;height:100%;background:linear-gradient(90deg,#7c3aed,#a855f7);border-radius:999px;--target-w:40%;--delay:.1s"></div>
                  </div>
                  <span style="font-size:.72rem;color:#888;font-weight:600">40%</span>
                </div>
                <div style="font-size:.75rem;color:#aaa">Lycée Voillaume · 20/02/2026 · Code : P-HPDQ3F7V</div>
              </article>

              <article class="card cert-card sr sr-d2" style="border-top:3px solid #8b5cf6">
                <div class="cert-top">
                  <span class="cert-prov" style="background:rgba(139,92,246,0.08);color:#8b5cf6">GIP Pix · 2024</span>
                  <span class="cert-ok">Obtenue</span>
                </div>
                <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
                  <div style="flex-shrink:0;width:64px;height:64px;border-radius:14px;background:#000;border:1px solid rgba(0,0,0,0.1);display:flex;align-items:center;justify-content:center;padding:6px">
                    ${pixLogo ? `<img src="${pixLogo}" alt="PIX" style="width:100%;object-fit:contain">` : '<strong style="color:#8b5cf6">PIX</strong>'}
                  </div>
                  <div>
                    <h3 style="margin-bottom:4px">Certification Pix</h3>
                    <span style="display:inline-block;font-size:.72rem;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(139,92,246,0.1);color:#8b5cf6">1ère certification</span>
                    <div style="font-size:.8rem;font-weight:700;color:#8b5cf6;margin-top:4px">196 <span style="color:#aaa;font-weight:400">/ 896 PIX</span></div>
                  </div>
                </div>
                <p class="cert-desc">Première certification PIX validant les compétences numériques de base.</p>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
                  <div style="flex:1;height:3px;border-radius:999px;background:var(--border);overflow:hidden">
                    <div class="skill-bar-fill" style="width:22%;height:100%;background:linear-gradient(90deg,#8b5cf6,#c4b5fd);border-radius:999px;--target-w:22%;--delay:.2s"></div>
                  </div>
                  <span style="font-size:.72rem;color:#888;font-weight:600">22%</span>
                </div>
                <div style="font-size:.75rem;color:#aaa">Lycée Voillaume · 15/04/2024 · Code : P-6VBMRMTW</div>
              </article>
            </div>
          </section>

          <!-- ── SÉCURITÉ ── -->
          <section class="certs-section">
            <div class="section-head sr"><h2>Sécurité</h2><p>Bonnes pratiques, protection des données et hygiène informatique.</p></div>
            <div class="grid-3 cert-grid">
              ${rgpdModules.map((c,idx)=>`
                <article class="card cert-card sr">
                  <div class="cert-top">
                    <span class="cert-prov">Atelier RGPD</span>
                    <span class="cert-ok">Obtenue</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
                    <div style="flex-shrink:0;width:64px;height:64px;border-radius:14px;background:#fff;border:1px solid rgba(0,0,0,0.1);display:flex;align-items:center;justify-content:center;padding:8px">
                      ${rgpdLogo ? `<img src="${rgpdLogo}" alt="RGPD" style="width:100%;height:100%;object-fit:contain">` : '<span style="font-size:.6rem;font-weight:800;color:#006fff">RGPD</span>'}
                    </div>
                    <h3 style="margin:0">${c.title}</h3>
                  </div>
                  <p class="cert-desc">${c.desc}</p>
                  <a href="assets/rgpd-module${idx+1}.pdf" target="_blank" rel="noopener">
                    <button class="cert-btn">Voir l'attestation (PDF)</button>
                  </a>
                </article>
              `).join('')}
              <article class="card cert-card">
                <div class="cert-top">
                  <span class="cert-prov">ANSSI · SecNumAcadémie</span>
                  <span class="cert-ok">Obtenue</span>
                </div>
                <div style="display:flex;align-items:center;gap:12px;margin:10px 0 8px">
                  <div style="flex-shrink:0;width:64px;height:64px;border-radius:14px;background:#fff;border:1px solid rgba(0,0,0,0.1);display:flex;align-items:center;justify-content:center;padding:6px">
                    ${anssiLogo ? `<img src="${anssiLogo}" alt="ANSSI" style="width:100%;height:100%;object-fit:contain">` : '<span style="font-size:.6rem;font-weight:800;color:#006fff">ANSSI</span>'}
                  </div>
                  <h3 style="margin:0">Sensibilisation cybersécurité</h3>
                </div>
                <p class="cert-desc">Formation ANSSI sur la cybersécurité : gestion des risques, bonnes pratiques et protection des systèmes d'information.</p>
                <a href="assets/attestation_Senscyber.pdf" target="_blank" rel="noopener">
                  <button class="cert-btn">Voir l'attestation (PDF)</button>
                </a>
              </article>

              <!-- ── AFP / Google News Initiative ── -->
              <article class="card cert-card sr">
                <div class="cert-top">
                  <span class="cert-prov">AFP · Google News Initiative</span>
                  <span class="cert-ok">Obtenue</span>
                </div>
                <div style="display:flex;align-items:center;gap:12px;margin:10px 0 8px">
                  <div style="flex-shrink:0;width:64px;height:64px;border-radius:14px;background:#fff;border:1px solid rgba(0,0,0,0.1);display:flex;align-items:center;justify-content:center;padding:8px;font-size:.65rem;font-weight:800;color:#006fff;text-align:center;line-height:1.2">AFP<br><span style="color:#006fff">GNI</span></div>
                  <div>
                    <h3 style="margin:0 0 4px">Recherche avancée sur le web</h3>
                    <span style="display:inline-block;font-size:.72rem;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(0,111,255,0.1);color:#006fff">digitalcourses.afp.com</span>
                  </div>
                </div>
                <p class="cert-desc">Cours AFP créé avec le soutien de Google News Initiative — techniques de recherche avancée pour n'obtenir que l'information pertinente. Émis le 09/04/2025 · ID : andcg6rgaz</p>
                <a href="assets/certificate-afp-gni.jpg" target="_blank" rel="noopener">
                  <button class="cert-btn">Voir le certificat</button>
                </a>
              </article>
            </div>
          </section>


        </section>
      </main>
    </div>
  `;
}

// ── VEILLE PAGE ──

function renderVeille() {
  const atlasV = VEILLES_DATA.find(v => v.id === 'atlas') || VEILLES_DATA[1];

  return `
    <div class="fade-in">
      <div id="veille-modal-container"></div>

      <!-- HEADER -->
      <header class="page-header" style="position:relative;overflow:hidden">
        <canvas id="code-rain" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"></canvas>
        <div class="container" style="position:relative;z-index:1">
          <span class="badge badge-shine sr">Veille Technologique · BTS SIO SLAM 2026</span>
          <h1 class="sr" style="margin-top:16px">ChatGPT Atlas.</h1>
          <p class="subtitle sr sr-d1">Un navigateur qui ne cherche plus — il <em style="font-style:italic;color:#c4b5fd">agit</em>. Analyse approfondie du navigateur intelligent d'OpenAI qui redéfinit notre rapport au web.</p>

          <!-- MÉTHODOLOGIE INLINE -->
          <div class="sr sr-d2" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:28px">
            ${[
              {icon:'<i class="fas fa-rss" style="font-size:.8rem"></i>', label:'Feedly', desc:'Flux RSS spécialisés IA'},
              {icon:'<i class="fas fa-bookmark" style="font-size:.8rem"></i>', label:'Pocket', desc:'Articles annotés'},
              {icon:'<i class="fas fa-globe" style="font-size:.8rem"></i>', label:'OpenAI Blog', desc:'Sources officielles'},
              {icon:'<i class="fas fa-newspaper" style="font-size:.8rem"></i>', label:'MacG / Wired', desc:'Presse tech'},
            ].map(m=>`
              <div style="display:flex;align-items:center;gap:8px;padding:7px 14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:999px;font-size:.78rem;color:rgba(255,255,255,0.75)">
                <span>${m.icon}</span>
                <strong style="color:#fff;font-weight:600">${m.label}</strong>
                <span style="opacity:.5">·</span>
                <span>${m.desc}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </header>

      <main class="veille-page">
        <div class="container">

          <!-- INTRO HERO BAND -->
          <section style="padding:56px 0 0">
            <div class="card sr" style="border-top:3px solid #8b3dff;padding:clamp(24px,5vw,44px);position:relative;overflow:hidden;background:linear-gradient(135deg,rgba(139,61,255,0.04) 0%,transparent 60%)">
              <div style="position:absolute;top:-40px;right:-40px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(139,61,255,0.12),transparent 70%);pointer-events:none"></div>
              <div style="display:flex;flex-wrap:wrap;align-items:flex-start;gap:24px">
                <div style="flex:1;min-width:240px">
                  <span class="tag tag-purple" style="margin-bottom:14px;display:inline-block"><i class="fas fa-globe" style="margin-right:6px;font-size:.8rem"></i>Navigateurs IA · Octobre 2025</span>
                  <h2 style="font-family:'Syne',sans-serif;font-size:clamp(1.4rem,3.5vw,2.1rem);font-weight:800;letter-spacing:-.02em;line-height:1.2;margin-bottom:14px;color:var(--text)">
                    La fin du navigateur passif.<br>
                    <span style="background:linear-gradient(135deg,#8b3dff,#6366f1);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">L'ère de l'agent web.</span>
                  </h2>
                  <p style="color:var(--sub-text);font-size:.95rem;line-height:1.75;max-width:560px">
                    OpenAI a lancé <strong style="color:var(--text)">ChatGPT Atlas</strong> en octobre 2025 — un navigateur basé sur Chromium qui intègre directement l'IA dans chaque page visitée. Ce n'est plus un outil de recherche : c'est un <strong style="color:var(--text)">agent autonome</strong> qui comprend, résume et agit à votre place.
                  </p>
                </div>
                <div style="display:flex;flex-direction:column;gap:10px;flex-shrink:0">
                  ${[
                    {k:'Sorti en',v:'Oct. 2025'},
                    {k:'Moteur',v:'Chromium'},
                    {k:'IA',v:'GPT-4o'},
                    {k:'Architecture',v:'OWL'},
                  ].map(s=>`
                    <div style="text-align:right">
                      <div style="font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;color:#aaa;font-weight:600">${s.k}</div>
                      <div style="font-family:'Syne',sans-serif;font-weight:800;font-size:1rem;color:var(--text)">${s.v}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </section>

          <!-- 3 BLOCS PRINCIPAUX -->
          <section style="padding:48px 0 0">
            <div class="section-head sr">
              <h2>Analyse complète en 3 dimensions</h2>
              <p>Concept, fonctionnalités clés et enjeux — tout ce qu'il faut savoir sur Atlas.</p>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;margin-top:8px">

              <!-- BLOC 1 : CONCEPT -->
              <div class="card sr sr-d1" style="border-top:3px solid #006fff;display:flex;flex-direction:column;gap:14px">
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:44px;height:44px;border-radius:12px;background:rgba(0,111,255,0.1);border:1.5px solid rgba(0,111,255,0.2);display:flex;align-items:center;justify-content:center;font-size:1rem;color:#006fff;flex-shrink:0"><i class="fas fa-brain"></i></div>
                  <div>
                    <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#006fff;margin-bottom:2px">Concept</div>
                    <h3 style="font-size:1rem;font-weight:800;color:var(--text);margin:0">L'agent qui navigue</h3>
                  </div>
                </div>
                <p style="font-size:.875rem;color:var(--sub-text);line-height:1.7">Chrome affiche. Atlas <strong style="color:var(--text)">comprend et agit</strong>. L'IA lit chaque page en temps réel, interprète son contenu et peut exécuter des actions à votre place — sans que vous n'ayez à cliquer manuellement.</p>
                <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;flex-direction:column;gap:8px">
                  ${[
                    'Basé sur Chromium — compatible partout',
                    'IA intégrée nativement dans le navigateur',
                    'Barre de commande remplace l\'URL',
                    'Architecture OWL pour l\'isolation sécurité',
                  ].map(p=>`
                    <div style="display:flex;gap:8px;align-items:flex-start;font-size:.82rem;color:var(--sub-text)">
                      <span style="color:#006fff;flex-shrink:0;margin-top:2px"><i class="fas fa-chevron-right" style="font-size:.65rem"></i></span>
                      <span>${p}</span>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- BLOC 2 : FONCTIONNALITÉS -->
              <div class="card sr sr-d2" style="border-top:3px solid #8b3dff;display:flex;flex-direction:column;gap:14px">
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:44px;height:44px;border-radius:12px;background:rgba(139,61,255,0.1);border:1.5px solid rgba(139,61,255,0.2);display:flex;align-items:center;justify-content:center;font-size:1rem;color:#8b3dff;flex-shrink:0"><i class="fas fa-bolt"></i></div>
                  <div>
                    <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#8b3dff;margin-bottom:2px">Fonctionnalités</div>
                    <h3 style="font-size:1rem;font-weight:800;color:var(--text);margin:0">Ce qu'il fait concrètement</h3>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:10px">
                  ${[
                    {icon:'<i class="fas fa-wpforms"></i>', title:'Remplissage auto', desc:'Formulaires complétés sans saisie manuelle'},
                    {icon:'<i class="fas fa-align-left"></i>', title:'Résumés instantanés', desc:'Chaque page analysée et synthétisée à la volée'},
                    {icon:'<i class="fas fa-robot"></i>', title:'Mode Agent', desc:'Réserve, achète, s\'inscrit à votre place'},
                    {icon:'<i class="fas fa-comments"></i>', title:'Navigation conversationnelle', desc:'Parlez à votre navigateur en langage naturel'},
                    {icon:'<i class="fas fa-filter"></i>', title:'Tri de l\'information', desc:'L\'IA filtre le bruit, vous livre l\'essentiel'},
                  ].map(f=>`
                    <div style="display:flex;gap:10px;align-items:flex-start;padding:9px 12px;background:rgba(139,61,255,0.04);border-radius:10px;border:1px solid rgba(139,61,255,0.08)">
                      <span style="font-size:.9rem;color:#8b3dff;flex-shrink:0;margin-top:2px;width:16px;text-align:center">${f.icon}</span>
                      <div>
                        <div style="font-size:.82rem;font-weight:700;color:var(--text);margin-bottom:2px">${f.title}</div>
                        <div style="font-size:.77rem;color:var(--sub-text)">${f.desc}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- BLOC 3 : ENJEUX -->
              <div class="card sr sr-d3" style="border-top:3px solid #d97706;display:flex;flex-direction:column;gap:14px">
                <div style="display:flex;align-items:center;gap:12px">
                  <div style="width:44px;height:44px;border-radius:12px;background:rgba(217,119,6,0.1);border:1.5px solid rgba(217,119,6,0.2);display:flex;align-items:center;justify-content:center;font-size:1rem;color:#d97706;flex-shrink:0"><i class="fas fa-balance-scale"></i></div>
                  <div>
                    <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#d97706;margin-bottom:2px">Enjeux</div>
                    <h3 style="font-size:1rem;font-weight:800;color:var(--text);margin:0">Opportunités & risques</h3>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px">
                  <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#059669;margin-bottom:4px"><i class="fas fa-check-circle" style="margin-right:5px"></i>Opportunités</div>
                  ${[
                    'Gain de temps massif sur les tâches répétitives',
                    'Navigation accessible aux profils non-techniques',
                    'Recherche conversationnelle bien plus précise',
                  ].map(p=>`
                    <div style="display:flex;gap:8px;font-size:.82rem;color:var(--sub-text);padding-left:4px">
                      <span style="color:#059669;flex-shrink:0">→</span><span>${p}</span>
                    </div>
                  `).join('')}
                </div>
                <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:8px">
                  <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#ef4444;margin-bottom:4px"><i class="fas fa-exclamation-triangle" style="margin-right:5px"></i>Risques</div>
                  ${[
                    'Données personnelles exposées à OpenAI',
                    'Dépendance à un acteur américain unique',
                    'Erreurs de l\'agent sur des tâches critiques',
                    'Questions de souveraineté numérique (AI Act)',
                  ].map(p=>`
                    <div style="display:flex;gap:8px;font-size:.82rem;color:var(--sub-text);padding-left:4px">
                      <span style="color:#ef4444;flex-shrink:0">→</span><span>${p}</span>
                    </div>
                  `).join('')}
                </div>
                <div style="border-top:1px solid var(--border);padding-top:12px;background:rgba(217,119,6,0.04);border-radius:10px;padding:12px;border:1px solid rgba(217,119,6,0.12);margin-top:4px">
                  <p style="font-size:.8rem;color:var(--sub-text);line-height:1.65;font-style:italic">"La vraie question n'est pas <strong style="color:var(--text);font-style:normal">est-ce que ça marche</strong> — mais à quel prix accepte-t-on de déléguer sa navigation à une IA ?"</p>
                </div>
              </div>
            </div>
          </section>

          <!-- IMPACT FUTUR -->
          <section style="padding:48px 0 0">
            <div class="card sr" style="background:linear-gradient(135deg,rgba(99,102,241,0.06),rgba(139,61,255,0.04));border:1px solid rgba(139,61,255,0.15);border-radius:20px;padding:clamp(24px,4vw,40px)">
              <div style="font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#8b3dff;margin-bottom:12px"><i class="fas fa-telescope" style="margin-right:6px"></i>Impact sur l'avenir du web</div>
              <h3 style="font-family:'Syne',sans-serif;font-size:1.15rem;font-weight:800;color:var(--text);margin-bottom:20px">Atlas préfigure la navigation de demain</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px">
                ${[
                  {icon:'<i class="fas fa-comments"></i>', title:'Recherche conversationnelle', desc:'La liste de liens disparaît au profit du dialogue direct avec l\'IA.'},
                  {icon:'<i class="fas fa-code"></i>', title:'Sites optimisés pour agents', desc:'Les développeurs devront concevoir leurs interfaces pour les IA, pas seulement les humains.'},
                  {icon:'<i class="fas fa-gavel"></i>', title:'Réglementation EU', desc:'L\'AI Act européen va encadrer strictement ce que les agents peuvent faire en autonomie.'},
                  {icon:'<i class="fas fa-flag-checkered"></i>', title:'Guerre des navigateurs IA', desc:'Google Jarvis, Apple et Copilot suivront — la bataille pour le navigateur de demain ne fait que commencer.'},
                ].map(i=>`
                  <div style="padding:16px;background:rgba(255,255,255,0.03);border-radius:12px;border:1px solid rgba(255,255,255,0.06)">
                    <div style="font-size:1.1rem;color:#8b3dff;margin-bottom:10px">${i.icon}</div>
                    <div style="font-size:.82rem;font-weight:700;color:var(--text);margin-bottom:6px">${i.title}</div>
                    <div style="font-size:.77rem;color:var(--sub-text);line-height:1.6">${i.desc}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <!-- SOURCES -->
          <section style="padding:40px 0 0">
            <div class="section-head sr">
              <h2>Sources consultées</h2>
              <p>Documentation officielle, presse spécialisée et analyses techniques.</p>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${atlasV.sources.map(s=>`
                <a href="${s.url}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--card-bg);border-radius:12px;text-decoration:none;color:var(--text);font-size:.85rem;font-weight:500;border:1px solid var(--border);transition:border-color .2s" onmouseover="this.style.borderColor='rgba(139,61,255,0.3)'" onmouseout="this.style.borderColor='var(--border)'">
                  <span style="width:30px;height:30px;border-radius:8px;background:rgba(139,61,255,0.1);border:1px solid rgba(139,61,255,0.2);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#8b3dff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </span>
                  <span style="flex:1">${s.name}</span>
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 3h7v7M13 3L3 13" stroke="#aaa" stroke-width="1.5" stroke-linecap="round"/></svg>
                </a>
              `).join('')}
            </div>
          </section>

          <!-- CTA PREMIUM -->
          <section style="padding:48px 0 80px">
            <div class="sr" style="position:relative;border-radius:24px;overflow:hidden;background:linear-gradient(135deg,#0f0f1a 0%,#1a1040 50%,#0a0a18 100%);border:1px solid rgba(139,61,255,0.25);padding:clamp(32px,5vw,56px);text-align:center">

              <!-- Glow décoratif -->
              <div style="position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:400px;height:200px;background:radial-gradient(ellipse,rgba(139,61,255,0.2),transparent 70%);pointer-events:none"></div>
              <div style="position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(to right,transparent,rgba(139,61,255,0.5),transparent)"></div>

              <div style="position:relative">
                <span style="display:inline-block;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#a78bfa;margin-bottom:16px;padding:5px 14px;background:rgba(139,61,255,0.12);border:1px solid rgba(139,61,255,0.25);border-radius:999px"><i class="fas fa-file-pdf" style="margin-right:6px"></i>Dossier complet</span>
                <h2 style="font-family:'Syne',sans-serif;font-size:clamp(1.6rem,4vw,2.4rem);font-weight:800;color:#fff;letter-spacing:-.02em;margin-bottom:14px;line-height:1.2">
                  Vous voulez aller plus loin ?
                </h2>
                <p style="color:rgba(255,255,255,0.55);font-size:.95rem;line-height:1.75;max-width:500px;margin:0 auto 36px">
                  J'ai réalisé une présentation complète de <strong style="color:rgba(255,255,255,0.85)">13 diapositives</strong> couvrant l'architecture technique OWL, les cas d'usage réels et une analyse comparative des navigateurs IA du marché.
                </p>
                <a href="assets/presentation-chatgpt-atlas.pdf" target="_blank" rel="noopener"
                   style="display:inline-flex;align-items:center;gap:12px;padding:16px 40px;background:linear-gradient(135deg,#7c3aed,#6366f1);color:#fff;text-decoration:none;border-radius:999px;font-family:'Syne',sans-serif;font-weight:700;font-size:1rem;letter-spacing:.01em;box-shadow:0 8px 32px rgba(124,58,237,0.45);transition:transform .2s,box-shadow .2s"
                   onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 14px 40px rgba(124,58,237,0.6)'"
                   onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 8px 32px rgba(124,58,237,0.45)'">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  Consulter la présentation complète
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </a>
                <p style="margin-top:16px;font-size:.75rem;color:rgba(255,255,255,0.3)">Format PDF · 13 slides · Réalisé en autonomie · Octobre 2025</p>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  `;
}

window.openVeilleModal = function(idx) {
  const v = VEILLES_DATA[idx];
  const colorBg = {
    "#006fff":"rgba(0,111,255,0.08)", "#8b3dff":"rgba(139,61,255,0.08)",
    "#059669":"rgba(5,150,105,0.08)", "#d97706":"rgba(217,119,6,0.08)"
  };
  const bg = colorBg[v.color] || "rgba(0,111,255,0.08)";

  document.getElementById('veille-modal-container').innerHTML = `
    <div onclick="closeVeilleModal()" style="position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px)">
      <div onclick="event.stopPropagation()" style="background:#fff;border-radius:22px;max-width:680px;width:100%;max-height:88vh;overflow-y:auto;box-shadow:0 32px 80px rgba(0,0,0,0.22);animation:pfSlideUp .35s cubic-bezier(.22,1,.36,1)">
        <div style="padding:28px 28px 20px;border-bottom:1px solid #f0f0f0;position:sticky;top:0;background:#fff;border-radius:22px 22px 0 0;z-index:1">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">
            <div style="display:flex;align-items:center;gap:14px">
              <div style="font-size:2rem;line-height:1">${v.emoji}</div>
              <div>
                <div style="display:flex;gap:8px;margin-bottom:6px"><span class="tag ${v.tag}">${v.tagLbl}</span></div>
                <h2 style="margin:0;font-size:1.2rem;font-weight:800;line-height:1.2">${v.title}</h2>
              </div>
            </div>
            <button onclick="closeVeilleModal()" style="background:#f5f5f5;border:none;border-radius:10px;width:34px;height:34px;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center;flex-shrink:0">×</button>
          </div>
        </div>
        <div style="padding:24px 28px 28px">
          <div style="background:${bg};border-radius:14px;padding:16px 18px;margin-bottom:22px;border-left:3px solid ${v.color}">
            <p style="margin:0;font-size:.9rem;line-height:1.7;color:#444">${v.description}</p>
          </div>
          <h3 style="font-size:.9rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#999;margin-bottom:12px">Points clés</h3>
          <ul style="list-style:none;padding:0;margin:0 0 24px;display:flex;flex-direction:column;gap:9px">
            ${v.points.map((p,i)=>`
              <li style="display:flex;gap:10px;align-items:flex-start;font-size:.875rem;color:#444;line-height:1.55">
                <span style="width:20px;height:20px;border-radius:6px;background:${bg};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700;color:${v.color};font-size:.72rem;margin-top:1px">${i+1}</span>
                ${p}
              </li>
            `).join('')}
          </ul>
          ${v.pdf ? `
            <div style="margin-bottom:24px">
              <h3 style="font-size:.9rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#999;margin-bottom:12px">Ma présentation</h3>
              <div style="border-radius:14px;overflow:hidden;border:1px solid ${v.color}30;box-shadow:0 4px 20px ${v.color}15">
                <div style="background:linear-gradient(135deg,${v.color}15,${v.color}05);padding:10px 16px;display:flex;align-items:center;justify-content:space-between">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:.95rem;color:${v.color}"><i class="fas fa-file-pdf"></i></span>
                    <span style="font-size:.82rem;font-weight:700;color:${v.color}">Présentation complète</span>
                  </div>
                  <a href="${v.pdf}" download style="font-size:.75rem;padding:4px 12px;border-radius:999px;background:${v.color};color:#fff;text-decoration:none;font-weight:600"><i class="fas fa-download" style="margin-right:4px"></i>Télécharger</a>
                </div>
                <iframe src="${v.pdf}" style="width:100%;height:420px;border:none;display:block" title="Présentation"></iframe>
              </div>
            </div>
          ` : ''}
          <h3 style="font-size:.9rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#999;margin-bottom:12px">Sources consultées</h3>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${v.sources.map(s=>`
              <a href="${s.url}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:#f8f8f8;border-radius:10px;text-decoration:none;color:#222;font-size:.84rem;font-weight:500;border:1px solid #eee;transition:all .2s">
                <span style="width:28px;height:28px;border-radius:8px;background:${bg};display:flex;align-items:center;justify-content:center;flex-shrink:0">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="${v.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <span style="flex:1">${s.name}</span>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 3h7v7M13 3L3 13" stroke="#aaa" stroke-width="1.5" stroke-linecap="round"/></svg>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
};

window.closeVeilleModal = function() {
  document.getElementById('veille-modal-container').innerHTML = '';
};

// ── CONTACT PAGE ──

function renderContact() {
  return `
    <div class="fade-in">
      <header class="page-header">
        <canvas id="code-rain" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"></canvas>
        <div class="container">
          <h1 class="sr">Me contacter.</h1>
          <p class="subtitle sr sr-d1">Une question, une opportunité de stage ou juste un bonjour ? N'hésitez pas à me contacter.</p>
        </div>
      </header>
      <main style="padding:0 6% 80px;max-width:1100px;margin:0 auto">
        <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;margin-bottom:48px">
          ${[
            {label:"Email",value:"nassim.haddoubenderbal@email.com",href:"mailto:nassim.haddoubenderbal@email.com",color:"#006fff"},
            {label:"LinkedIn",value:"linkedin.com/in/nassim-haddou-6045b8310",href:"https://www.linkedin.com/in/nassim-haddou-6045b8310/",color:"#8b3dff"},
            {label:"GitHub",value:"github.com/NA2S936",href:"https://github.com/NA2S936",color:"#059669"},
          ].map(info=>`
            <a href="${info.href}" target="_blank" rel="noopener" class="card sr" style="display:flex;align-items:center;gap:16px;padding:22px 24px;text-decoration:none;border-radius:16px;border-top:3px solid ${info.color}">
              <div style="width:48px;height:48px;border-radius:12px;background:${info.color}12;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.3rem">
                ${info.label === 'Email' ? '<i class="fas fa-envelope" style="font-size:1.2rem;color:'+info.color+'"></i>' : info.label === 'LinkedIn' ? '<i class="fab fa-linkedin" style="font-size:1.2rem;color:'+info.color+'"></i>' : '<i class="fab fa-github" style="font-size:1.2rem;color:'+info.color+'"></i>'}
              </div>
              <div>
                <p style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:${info.color};margin-bottom:3px">${info.label}</p>
                <p style="font-size:.85rem;font-weight:500;color:var(--text);word-break:break-all">${info.value}</p>
              </div>
            </a>
          `).join('')}
        </section>

        <section class="card sr" style="padding:clamp(20px,5vw,40px) clamp(20px,5vw,44px);border-radius:20px;max-width:760px;margin:0 auto">
          <div style="margin-bottom:28px">
            <h2 style="font-family:'Syne',sans-serif;font-size:1.5rem;font-weight:800;letter-spacing:-.02em;margin-bottom:6px">Envoyer un message</h2>
            <p style="color:var(--sub-text);font-size:.9rem">Le formulaire ouvrira votre client mail avec les informations pré-remplies.</p>
          </div>
          <div id="contact-success" style="display:none;background:rgba(5,150,105,0.1);border:1px solid rgba(5,150,105,0.3);border-radius:12px;padding:14px 18px;margin-bottom:24px">
            <span style="color:#059669;font-weight:600;font-size:.88rem"><i class="fas fa-check-circle" style="margin-right:6px"></i>Client mail ouvert ! À très bientôt</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:18px;margin-bottom:18px">
            <div>
              <label style="display:block;font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--sub-text);margin-bottom:8px">Nom & prénom</label>
              <input id="contact-nom" type="text" placeholder="Ex : Marie Dupont" class="contact-input">
            </div>
            <div>
              <label style="display:block;font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--sub-text);margin-bottom:8px">Votre email</label>
              <input id="contact-email" type="email" placeholder="Ex : marie@exemple.com" class="contact-input">
            </div>
          </div>
          <div style="margin-bottom:18px">
            <label style="display:block;font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--sub-text);margin-bottom:8px">Sujet</label>
            <input id="contact-sujet" type="text" placeholder="Ex : Opportunité de stage, Projet collaboratif..." class="contact-input">
          </div>
          <div style="margin-bottom:28px">
            <label style="display:block;font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--sub-text);margin-bottom:8px">Message</label>
            <textarea id="contact-message" placeholder="Décrivez votre projet, votre besoin ou simplement présentez-vous..." rows="5" class="contact-input" style="resize:vertical"></textarea>
          </div>
          <button onclick="submitContact()" style="display:inline-flex;align-items:center;gap:10px;padding:14px 32px;background:linear-gradient(135deg,#006fff,#8b3dff);color:#fff;border:none;border-radius:999px;font-family:'Syne',sans-serif;font-weight:700;font-size:.92rem;cursor:pointer;box-shadow:0 8px 24px rgba(0,111,255,0.3)">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            Envoyer le message
          </button>
        </section>
      </main>
    </div>
  `;
}

window.submitContact = function() {
  const nom = document.getElementById('contact-nom').value;
  const email = document.getElementById('contact-email').value;
  const sujet = document.getElementById('contact-sujet').value;
  const message = document.getElementById('contact-message').value;
  const mailto = `mailto:nassim.haddoubenderbal@email.com?subject=${encodeURIComponent(sujet||'Contact Portfolio')}&body=${encodeURIComponent(`Nom : ${nom}\nEmail : ${email}\n\n${message}`)}`;
  window.open(mailto);
  const success = document.getElementById('contact-success');
  if (success) { success.style.display = 'block'; setTimeout(() => success.style.display = 'none', 4000); }
};

// ── MAIN RENDER ──

function renderPage(page) {
  // Inject FontAwesome if not already present
  if (!document.getElementById('fa-cdn')) {
    const fa = document.createElement('link');
    fa.id = 'fa-cdn';
    fa.rel = 'stylesheet';
    fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css';
    document.head.appendChild(fa);
  }

  // Cleanup old canvases
  document.querySelectorAll('canvas').forEach(c => { if (c._cleanup) c._cleanup(); });

  if (page === 'splash') {
    renderSplash();
    return;
  }

  const root = document.getElementById('root');
  root.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.id = 'app-wrapper';
  wrapper.className = `pf${isDark ? ' dark' : ''}`;
  wrapper.style.transition = 'opacity 0.3s ease';

  wrapper.appendChild(renderNav());

  const content = document.createElement('div');
  let html = '';
  switch(page) {
    case 'accueil': html = renderAccueil(); break;
    case 'stages': html = renderStages(); break;
    case 'projets': html = renderProjets(); break;
    case 'certifications': html = renderCertifications(); break;
    case 'veille': html = renderVeille(); break;
    case 'contact': html = renderContact(); break;
  }
  content.innerHTML = html;
  wrapper.appendChild(content);
  wrapper.appendChild(renderFooter());

  root.appendChild(wrapper);

  // Init code rain
  setTimeout(() => {
    const canvas = document.getElementById('code-rain');
    if (canvas) initCodeRain(canvas);
    initScrollReveal();
  }, 50);
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  renderSplash();
});
