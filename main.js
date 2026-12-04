(function () {
"use strict";
/* Le Hub, 1987 · CESI Saint-Nazaire
   Défi « Bug dans la matrice », Nuit de l'Info.
   Spoilers : la liste des anomalies est dans le README. */

const ANOMALIES = {
  horloge:  { title: "L'horloge remonte le temps", where: "En-tête, heure locale",
              hint: "Le temps, ici, va-t-il vraiment dans le bon sens ?" },
  ombres:   { title: "Les ombres fuient vers le soleil", where: "Maquette 3D",
              hint: "Regardez d'où vient la lumière, puis où tombent les ombres." },
  date:     { title: "Un 31 novembre au calendrier", where: "Agenda de la saison",
              hint: "Trente jours ont septembre, avril, juin et…" },
  qr:       { title: "Un code QR dans une brochure de 1987", where: "Coupon-réponse",
              hint: "En 1987, on tapait 3615. Rien d'autre." },
  jumeaux:  { title: "Deux professeurs, un seul visage", where: "L'équipe pédagogique",
              hint: "Chaque visage est unique. Normalement." },
  devise:   { title: "La devise s'est inversée", where: "Accueil, après la visite",
              hint: "Relisez la devise… en remontant tout en haut." },
  logo:     { title: "Le S du logo est en miroir", where: "Pied de page",
              hint: "Le logo du bas se regarde-t-il dans un miroir ?" },
  effectif: { title: "600 apprenants… ou 60 ?", where: "Campus et Contact",
              hint: "Comptez les apprenants. Deux fois." },
};
const TOTAL = Object.keys(ANOMALIES).length;
const STORE_KEY = "hub1987-carnet";

/* ---------------- Stockage local (facultatif) ---------------- */
function loadFound() {
  try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]").filter(k => k in ANOMALIES)); }
  catch { return new Set(); }
}
function saveFound(set) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify([...set])); } catch { /* navigation privée */ }
}
const found = loadFound();

/* ---------------- 1. Horloge ---------------- */
(function clock() {
  const el = document.getElementById("clock");
  let t = new Date();
  const pad = n => String(n).padStart(2, "0");
  const draw = () => { el.textContent = `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`; };
  draw();
  setInterval(() => { t = new Date(t.getTime() - 1000); draw(); }, 1000);
})();

/* ---------------- 2. Équipe illustrée ---------------- */
const TEAM = [
  { name: "Mme Annick Rolland", role: "Directrice du hub", p: { skin: "#f1c9a5", hair: "bob", hc: "#6b4a2f", glasses: true, tie: false, top: "#c4553a", mole: false } },
  { name: "M. Yann Le Goff", role: "Informatique & réseaux", p: { skin: "#e8b48e", hair: "side", hc: "#2f2f2f", glasses: true, tie: true, top: "#2e6a70", mole: true, stache: true } },
  { name: "Mme Sophie Diallo", role: "BTP", p: { skin: "#8d5a3b", hair: "bun", hc: "#1f1a17", glasses: false, tie: false, top: "#f6d91c", mole: false } },
  { name: "M. Pierre Moreau", role: "Industrie navale", p: { skin: "#e8b48e", hair: "side", hc: "#2f2f2f", glasses: true, tie: true, top: "#2e6a70", mole: true, stache: true }, twin: true },
  { name: "M. Hugo Bernard", role: "Management", p: { skin: "#f3d2b3", hair: "bald", hc: "#9a8f84", glasses: false, tie: true, top: "#5a5650", mole: false, beard: true } },
];

function portrait({ skin, hair, hc, glasses, tie, top, mole, stache, beard }) {
  const hairPaths = {
    bob:  `<path d="M58 70 C56 34 144 34 142 70 L146 112 C134 116 128 100 128 86 C116 62 84 62 72 86 C72 100 66 116 54 112 Z" fill="${hc}"/>`,
    side: `<path d="M62 78 C58 40 140 36 140 74 C128 58 104 54 92 60 C82 64 70 66 62 78 Z" fill="${hc}"/><path d="M92 60 C100 52 118 52 126 58" />`,
    bun:  `<circle cx="100" cy="34" r="14" fill="${hc}"/><path d="M62 76 C60 42 140 42 138 76 C124 60 76 60 62 76 Z" fill="${hc}"/>`,
    bald: `<path d="M62 84 C60 74 64 70 68 72 M138 84 C140 74 136 70 132 72" stroke="${hc}" stroke-width="6"/>`,
  };
  return `
  <svg viewBox="0 0 200 220" role="img">
    <g filter="url(#rough)" stroke="#2f2f2f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="100" cy="96" r="78" fill="#efe4c9" stroke="none"/>
      <path d="M30 220 C34 168 62 150 100 150 C138 150 166 168 170 220 Z" fill="${top}"/>
      <path d="M86 150 L100 172 L114 150" fill="#fbf6ea"/>
      ${tie ? `<path d="M100 170 L94 182 L100 214 L106 182 Z" fill="#f6d91c"/>` : ""}
      <rect x="88" y="122" width="24" height="30" fill="${skin}"/>
      <ellipse cx="100" cy="92" rx="38" ry="46" fill="${skin}"/>
      ${hairPaths[hair]}
      ${beard ? `<path d="M66 100 C70 140 130 140 134 100 C126 126 74 126 66 100 Z" fill="#9a8f84"/>` : ""}
      <circle cx="86" cy="92" r="3" fill="#2f2f2f"/><circle cx="114" cy="92" r="3" fill="#2f2f2f"/>
      ${glasses ? `<circle cx="86" cy="92" r="11" fill="none"/><circle cx="114" cy="92" r="11" fill="none"/><path d="M97 92 H103" fill="none"/>` : ""}
      <path d="M100 96 L96 110 L102 110" fill="none"/>
      ${stache ? `<path d="M88 118 C94 112 106 112 112 118 C106 116 94 116 88 118 Z" fill="#2f2f2f"/>` : ""}
      <path d="M90 122 C96 126 104 126 110 122" fill="none"/>
      ${mole ? `<circle cx="124" cy="108" r="1.8" fill="#2f2f2f"/>` : ""}
      ${top === "#2e6a70" ? `<circle cx="134" cy="182" r="5" fill="#f6d91c"/>` : ""}
    </g>
  </svg>`;
}

(function team() {
  const host = document.getElementById("team");
  host.innerHTML = TEAM.map((m, i) => `
    <figure class="member" ${m.p.mole ? 'data-anomaly="jumeaux"' : ""}>
      ${portrait(m.p)}
      <h3>${m.name}</h3>
      <p>${m.role}</p>
    </figure>`).join("");
  // Les portraits sont titrés pour les lecteurs d'écran
  host.querySelectorAll(".member svg").forEach((svg, i) => svg.setAttribute("aria-label", `Portrait de ${TEAM[i].name}`));
})();

/* ---------------- 3. Code QR (anachronisme) ---------------- */
(function qr() {
  const el = document.querySelector(".qr");
  const n = 21;
  let seed = 1987;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const finder = (x, y, ox, oy) => {
    const dx = x - ox, dy = y - oy;
    if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
    const edge = dx === 0 || dy === 0 || dx === 6 || dy === 6;
    const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
    return edge || core;
  };
  let html = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on = finder(x, y, 0, 0) ?? finder(x, y, 14, 0) ?? finder(x, y, 0, 14);
    if (on === null) {
      const sep = (x === 7 && (y < 8 || y > 12)) || (y === 7 && (x < 8 || x > 12)) || (x === 13 && y < 8) || (y === 13 && x < 8);
      on = sep ? false : (y === 6 || x === 6) ? (x + y) % 2 === 0 : rnd() > 0.52;
    }
    html += `<i class="${on ? "" : "o"}"></i>`;
  }
  el.innerHTML = html;
})();

/* ---------------- 4. Devise qui s'inverse ---------------- */
let mottoFlipped = false;
(function motto() {
  const motto = document.getElementById("motto");
  let visitedEnd = false;
  const endObs = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) visitedEnd = true; }, { threshold: 0.4 });
  endObs.observe(document.getElementById("contact"));
  const mottoObs = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting && visitedEnd && !mottoFlipped) {
        motto.textContent = "« La machine avant l'humain. »";
        mottoFlipped = true;
      }
    }
  });
  mottoObs.observe(motto);
})();

/* ---------------- 5. Navigation et finitions ---------------- */
(function ui() {
  const topbar = document.getElementById("topbar");
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const toTop = document.getElementById("to-top");
  const setMenu = open => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });

  const onScroll = () => {
    const y = window.scrollY;
    topbar.classList.toggle("scrolled", y > 40);
    toTop.classList.toggle("show", y > 900);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Lien actif selon la section visible
  const links = [...nav.querySelectorAll("a")];
  const spy = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));

  // Apparition au défilement (le contenu reste visible si ce script ne tourne pas)
  document.documentElement.classList.add("js");
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const ro = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); }
    }, { threshold: 0.12 });
    items.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; ro.observe(el); });
  } else items.forEach(el => el.classList.add("in"));

  // Coupon-réponse (aucun envoi réel)
  const form = document.getElementById("coupon");
  const msg = document.getElementById("coupon-msg");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const missing = [...form.querySelectorAll("input[required]")].filter(i => !i.value.trim());
    form.querySelectorAll("input").forEach(i => i.classList.toggle("invalid", missing.includes(i)));
    if (missing.length) { msg.textContent = "Il manque quelques lignes sur votre coupon."; missing[0].focus(); return; }
    const prenom = form.prenom.value.trim();
    msg.textContent = `Merci ${prenom} ! Votre coupon est posté, la documentation arrive sous 8 jours.`;
    form.reset();
  });
})();

/* ---------------- 6. Carnet d'enquête ---------------- */
const $ = id => document.getElementById(id);
const nb = $("notebook"), toggle = $("nb-toggle"), loupeBtn = $("nb-loupe");
let loupe = false;

function renderNotebook() {
  $("nb-count").textContent = `${found.size}/${TOTAL}`;
  $("nb-count-2").textContent = found.size;
  $("nb-meter").style.width = `${(found.size / TOTAL) * 100}%`;
  $("nb-list").innerHTML = [...found].map(k => `<li>${ANOMALIES[k].title}<small>${ANOMALIES[k].where}</small></li>`).join("");
  if (found.size === TOTAL) {
    $("nb-hint-text").textContent = "Vous avez vu à travers la matrice. Aucune machine ne remplace un regard humain.";
  }
}
function setOpen(open) {
  nb.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
}
function setLoupe(on) {
  loupe = on;
  document.body.classList.toggle("loupe", on);
  loupeBtn.setAttribute("aria-pressed", String(on));
  loupeBtn.textContent = on ? "Ranger la loupe" : "Activer la loupe";
}
toggle.addEventListener("click", () => setOpen(nb.hidden));
$("nb-close").addEventListener("click", () => setOpen(false));
loupeBtn.addEventListener("click", () => setLoupe(!loupe));
$("nb-reset").addEventListener("click", () => { found.clear(); saveFound(found); $("nb-hint-text").textContent = ""; renderNotebook(); });
let hintIdx = 0;
$("nb-hint").addEventListener("click", () => {
  const left = Object.keys(ANOMALIES).filter(k => !found.has(k));
  if (!left.length) return;
  $("nb-hint-text").textContent = ANOMALIES[left[hintIdx++ % left.length]].hint;
});

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
function mark(x, y, text) {
  const m = document.createElement("span");
  m.className = "mark";
  m.textContent = text;
  m.style.left = x + "px"; m.style.top = y + "px";
  document.body.appendChild(m);
  setTimeout(() => m.remove(), 1300);
}
function record(key, x, y) {
  if (found.has(key)) { mark(x, y, "déjà noté"); return; }
  found.add(key);
  saveFound(found);
  renderNotebook();
  mark(x, y, "Anomalie !");
  toast(found.size === TOTAL ? "Enquête bouclée : 8/8" : `Consigné : ${ANOMALIES[key].title}`);
}

let sceneHit = () => false; // remplacé par la scène 3D
document.addEventListener("click", e => {
  if (!loupe) return;
  if (e.target.closest("#notebook, #nb-toggle")) return;
  e.preventDefault();
  e.stopPropagation();
  const { clientX: x, clientY: y } = e;
  if (e.target.id === "scene") {
    if (sceneHit(e)) return record("ombres", x, y);
    return mark(x, y, "R.A.S.");
  }
  const el = e.target.closest("[data-anomaly]");
  if (el) {
    const key = el.dataset.anomaly;
    if (key === "devise" && !mottoFlipped) return mark(x, y, "R.A.S.");
    return record(key, x, y);
  }
  // Le chiffre « 600 » du campus compte aussi pour la contradiction d'effectif
  const stat = e.target.closest(".stats li");
  if (stat && /apprenants/i.test(stat.textContent)) return record("effectif", x, y);
  mark(x, y, "R.A.S.");
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") { setLoupe(false); setOpen(false); } });
renderNotebook();

console.log("%cMATRICE v1.987 %c 8 secteurs corrompus détectés. Ouvrez l'œil, pas le code.",
  "background:#2f2f2f;color:#f6d91c;font-weight:bold;padding:2px 6px", "color:#c4553a");

/* ---------------- 7. Maquette 3D ---------------- */
initScene().catch(err => {
  console.warn("Scène 3D indisponible :", err);
  $("scene-fallback").hidden = false;
});

async function initScene() {
  const THREE = window.THREE;
  if (!THREE) throw new Error("Three.js non chargé");
  const canvas = $("scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xe9dcc0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xe9dcc0, 38, 70);
  const camera = new THREE.PerspectiveCamera(36, 4 / 3, 0.1, 200);

  // Matériaux "toon" à trois tons, façon sérigraphie
  const grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  const mat = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
  const INK = 0x2f2f2f;
  const lineMat = new THREE.LineBasicMaterial({ color: INK });

  const casters = [];
  function add(geo, color, x, y, z, opts = {}) {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(x, y, z);
    if (opts.rot) m.rotation.set(...opts.rot);
    m.castShadow = opts.cast !== false;
    m.receiveShadow = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), lineMat);
    m.add(edges);
    (opts.parent || scene).add(m);
    if (m.castShadow && !opts.noHit) casters.push(m);
    return m;
  }

  // Sol et estuaire
  const land = add(new THREE.BoxGeometry(30, 0.6, 22), 0xd8c9a3, -3, -0.3, 0, { cast: false, noHit: true });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat(0x2e6a70));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.45; water.receiveShadow = true;
  scene.add(water);
  add(new THREE.BoxGeometry(14, 0.62, 1.4), 0x9a8f84, 4, -0.29, 11.6, { cast: false, noHit: true }); // quai

  // Campus CESI
  add(new THREE.BoxGeometry(7, 4, 4), 0xf3ead6, -4, 2, -1);
  add(new THREE.BoxGeometry(7.05, 0.6, 4.05), 0xf6d91c, -4, 3.4, -1, { noHit: true });
  add(new THREE.BoxGeometry(4, 2.6, 3.4), 0xe2d6bb, 1.6, 1.3, -1.6);
  add(new THREE.BoxGeometry(1.2, 1.8, 0.2), 0xf6d91c, -4, 0.9, 1.05, { noHit: true }); // porte
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++)
    add(new THREE.BoxGeometry(0.9, 0.7, 0.1), 0x2e6a70, -6.6 + i * 1.75, 1.3 + j * 1.3, 1.02, { cast: false, noHit: true });

  // Phare
  const lh = new THREE.Group(); lh.position.set(-11, 0, 6); scene.add(lh);
  add(new THREE.CylinderGeometry(0.7, 1, 6, 12), 0xfbf6ea, 0, 3, 0, { parent: lh });
  add(new THREE.CylinderGeometry(0.78, 0.86, 0.8, 12), 0xc4553a, 0, 2.2, 0, { parent: lh, noHit: true });
  add(new THREE.CylinderGeometry(0.72, 0.76, 0.8, 12), 0xc4553a, 0, 4.4, 0, { parent: lh, noHit: true });
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.9, 8), 0xf6d91c, 0, 6.45, 0, { parent: lh });
  add(new THREE.ConeGeometry(0.75, 0.8, 8), 0x2f2f2f, 0, 7.3, 0, { parent: lh });

  // Portique du chantier naval
  const crane = new THREE.Group(); crane.position.set(8, 0, 4); scene.add(crane);
  add(new THREE.BoxGeometry(0.6, 9, 0.6), 0xc4553a, -4, 4.5, 0, { parent: crane });
  add(new THREE.BoxGeometry(0.6, 9, 0.6), 0xc4553a, 4, 4.5, 0, { parent: crane });
  add(new THREE.BoxGeometry(10, 1, 1.2), 0xf6d91c, 0, 9.3, 0, { parent: crane });
  add(new THREE.BoxGeometry(1.4, 0.9, 1.4), 0x2f2f2f, 1.5, 8.4, 0, { parent: crane });

  // Arbres
  [[-9, -6], [-12, -2], [5, -6], [-1, 5], [-7, 9]].forEach(([x, z], i) => {
    add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), 0x6b4a2f, x, 0.5, z, { noHit: true });
    add(new THREE.ConeGeometry(0.9 + (i % 2) * 0.2, 2.4, 7), 0x4f7d5a, x, 2.1, z);
  });

  // Paquebot
  const ship = new THREE.Group(); scene.add(ship);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-4, 0); hullShape.lineTo(4, 0); hullShape.lineTo(5, 1.2); hullShape.lineTo(-4.4, 1.2); hullShape.lineTo(-4, 0);
  const hull = add(new THREE.ExtrudeGeometry(hullShape, { depth: 1.8, bevelEnabled: false }), 0x2f2f2f, 0, -0.4, -0.9, { parent: ship });
  add(new THREE.BoxGeometry(6, 0.9, 1.6), 0xfbf6ea, -0.2, 1.25, 0, { parent: ship });
  add(new THREE.BoxGeometry(4, 0.8, 1.4), 0xfbf6ea, -0.6, 2.1, 0, { parent: ship });
  add(new THREE.CylinderGeometry(0.35, 0.4, 1.2, 10), 0xf6d91c, 0.6, 3.0, 0, { parent: ship });
  ship.position.set(4, 0, 16);

  // Soleil : en haut à gauche, au fond…
  const sun = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), new THREE.MeshBasicMaterial({ color: 0xf6d91c, fog: false }));
  sun.add(new THREE.LineLoop(new THREE.EdgesGeometry(new THREE.CircleGeometry(3.4, 32)), lineMat));
  sun.position.set(-40, 5, -12);
  scene.add(sun);
  const rays = new THREE.Group(); sun.add(rays);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 0), new THREE.Vector3(Math.cos(a) * 5.6, Math.sin(a) * 5.6, 0)]);
    rays.add(new THREE.Line(g, lineMat));
  }

  // …mais la lumière vient de l'avant-droite : les ombres tombent vers le soleil.
  scene.add(new THREE.HemisphereLight(0xfff6dd, 0x8a7c66, 0.9));
  const light = new THREE.DirectionalLight(0xfff1cf, 2.2);
  light.position.set(18, 22, 20);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 80 });
  light.shadow.bias = -0.0008;
  scene.add(light);

  // Caméra : léger mouvement + parallaxe pointeur
  const target = new THREE.Vector3(-1, 2, 0);
  let px = 0, py = 0;
  canvas.addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  canvas.addEventListener("pointerleave", () => { px = py = 0; });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }

  // Clic loupe : soleil ou objet qui projette une ombre
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  sceneHit = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects([sun, ...casters, land], false);
    if (!hits.length) return false;
    const h = hits[0];
    if (h.object !== land) return true;
    // Sur le sol : seulement si le point cliqué est dans l'ombre (côté opposé à la lumière)
    const p = h.point;
    const toLight = light.position.clone().sub(p).normalize();
    ray.set(p.clone().add(new THREE.Vector3(0, 0.05, 0)), toLight);
    return ray.intersectObjects(casters, false).length > 0;
  };

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    resize();
    const t = clock.getElapsedTime();
    const sway = reduce ? 0 : Math.sin(t * 0.15) * 0.18;
    const ang = 0.72 + sway + px * 0.12;
    camera.position.set(Math.sin(ang) * 30, 14 - py * 2, Math.cos(ang) * 30);
    camera.lookAt(target);
    if (!reduce) {
      ship.position.x = 4 + Math.sin(t * 0.12) * 6;
      ship.rotation.z = Math.sin(t * 1.3) * 0.015;
      rays.rotation.z = t * 0.1;
    }
    sun.lookAt(camera.position);
    renderer.render(scene, camera);
  }
  frame();
}

})();
