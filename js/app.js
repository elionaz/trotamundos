// Lógica del quiz. Sin dependencias: el estado vive en `state` y render() repinta la pantalla.
const ROUND_SIZE = 5;
const LEVELS = ["easy", "medium", "hard"];
const LEVEL_KM = { easy: "5K", medium: "21K", hard: "42K" }; // distancia que se ve en el dorsal de cada nivel
const MAX_HINTS = 3;
const MAX_TRIES = 3; // oportunidades por pregunta al escribir (nivel hard)

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("flagstudy." + key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("flagstudy." + key, JSON.stringify(value));
    } catch {
      /* sin almacenamiento: se juega igual, solo no se guarda */
    }
  },
};

const state = {
  lang: store.get("lang", "es"),
  screen: "home", // home | quiz | results | lobby | mpresults
  mp: false, // true durante un duelo en red (ver multiplayer.js)
  topic: store.get("topic", "flags"), // flags | elements
  level: null,
  round: [], // [{ country, options, hints, tries, given, correct }]
  index: 0,
  newBest: false,
  timer: store.get("timer", false), // interruptor del cronómetro (pantalla de inicio)
  timed: false, // la tanda en curso se está cronometrando
  fx: null, // { kind: "ok" | "ko" | "retry", index, at }: animación de la última respuesta
};

// Puntos por pregunta: 100 si se acierta sin pistas, 75 con una, 50 con dos y 25 con tres.
const pointsFor = (correct, hints) => (correct ? 100 - 25 * hints : 0);
const roundPoints = () => state.round.reduce((sum, r) => sum + (r.points || 0), 0);

// Con el cronómetro, jugar solo puntúa como un duelo: la pregunta vale 200 al empezar y baja de
// forma continua hasta 0 cuando se acaba el tiempo; cada pista le quita un 25 %. Mismos tiempos
// y fórmula que en server.js (QUESTION_MS, questionValue).
const SOLO_MS = { easy: 30000, medium: 30000, hard: 60000 };
const SOLO_MAX_POINTS = 200;
const soloLeft = (q) => Math.min(1, Math.max(0, 1 - (performance.now() - q.startedAt) / SOLO_MS[state.level]));
const soloValue = (q) => Math.round(SOLO_MAX_POINTS * soloLeft(q) * (1 - 0.25 * q.hints));

const app = document.getElementById("app");
const t = () => I18N[state.lang];
const nameOf = (c) => c.name[state.lang];

// Temas del quiz. Los elementos tienen la misma forma que los países (ver js/elements.js).
const TOPICS = { flags: COUNTRIES, elements: ELEMENTS, literature: LITERATURE, states: STATES, cinema: CINEMA, sports: SPORTS, music: MUSIC, musicmx: MUSICMX };
const TOPIC_ICONS = { flags: "🏳️", elements: "⚗️", literature: "📚", states: "🇲🇽", cinema: "🎬", sports: "🏅", music: "🎸", musicmx: "🎺" };
// "mix" no es un tema más: mezcla en una misma tanda los temas elegidos en state.mix.
TOPIC_ICONS.mix = "🎲";
state.mix = store.get("mix", Object.keys(TOPICS));
if (!Array.isArray(state.mix)) state.mix = [];
state.mix = Object.keys(TOPICS).filter((x) => state.mix.includes(x));
if (!state.mix.length) state.mix = Object.keys(TOPICS);
if (!TOPICS[state.topic] && state.topic !== "mix") state.topic = "flags";
// Temas de los que salen las preguntas con la selección actual.
const topicsInPlay = () => (state.topic === "mix" ? state.mix : [state.topic]);
// Cada entrada sabe de qué tema es: en un duelo con temas mezclados cada pregunta trae el suyo.
for (const [topic, list] of Object.entries(TOPICS)) for (const item of list) item.topic = topic;
const items = () => topicsInPlay().flatMap((topic) => TOPICS[topic]);
// Texto que cambia según el tema: usa el de I18N[lang].elements si existe, si no el general.
// Durante una tanda manda el tema de la pregunta en pantalla, que puede ser distinto en cada una.
function tx(key) {
  const q = state.screen === "quiz" && state.round[state.index];
  const topic = q ? q.country.topic : state.topic;
  return (topic !== "flags" && t()[topic] && t()[topic][key]) || t()[key];
}
// Entradas de un nivel. Los temas pequeños (estados) juegan con todas en los tres niveles.
const inLevel = (c, level) => c.anyLevel || c.tier === level;
// Algunas entradas tienen varios enunciados (obras de un autor, descripciones de un estado):
// la pregunta lleva cuál toca (v) y aquí sale la entrada lista para pintar. En literatura la
// pista "otra obra" es la siguiente de la lista.
function variantOf(item, v = 0) {
  if (!item.clues) return item;
  const n = item.clues.length;
  return { ...item, v: v % n, clue: item.clues[v % n], capital: item.capital || item.clues[(v + 1) % n] };
}
// Clave para guardar récords y últimas tandas por tema y nivel (las banderas conservan la suya).
// Las marcas con cronómetro van aparte: ahí una pregunta vale hasta 200 y sin él, 100.
const scoreKey = (level, timed = state.timer) => (state.topic === "flags" ? level : `${state.topic}:${level}`) + (timed ? ":timed" : "");

// Lo que se adivina: la imagen de la bandera o la casilla con el símbolo del elemento.
function picture(item, cls, alt = "") {
  if (item.topic === "elements") {
    return el("span", { class: `${cls} tile`, text: item.symbol, role: alt ? "img" : null, "aria-label": alt || null });
  }
  if (item.clue) {
    // Temas de texto (literatura, estados): tarjeta con el enunciado en la postal;
    // en el repaso y en los efectos basta el icono del tema.
    if (cls !== "flag") return el("span", { class: `${cls} icon-thumb`, text: TOPIC_ICONS[item.topic] });
    return el("span", { class: `clue-card ${item.topic}` }, [
      el("span", { class: "clue-icon", "aria-hidden": "true", text: TOPIC_ICONS[item.topic] }),
      el("span", { class: "clue-text", text: item.clue[state.lang] }),
    ]);
  }
  return el("img", { class: cls, src: `flags/${item.code}.svg`, alt });
}

// En los temas de texto, el repaso recuerda también qué se preguntó.
const clueLine = (item) => item.clue && el("span", { class: "given clue-line", text: item.clue[state.lang] });

function setTopic(topic) {
  state.topic = topic;
  store.set("topic", topic);
  render();
}

function toggleMix(topic) {
  const next = state.mix.includes(topic) ? state.mix.filter((x) => x !== topic) : [...state.mix, topic];
  if (!next.length) return; // siempre queda al menos uno
  state.mix = Object.keys(TOPICS).filter((x) => next.includes(x));
  store.set("mix", state.mix);
  render();
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Quita acentos, mayúsculas y todo lo que no sea letra o número.
function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function acceptedAnswers(c) {
  return new Set([c.name.es, c.name.en, ...c.alt].map(normalize));
}

// Animación de acierto o error. Se guarda cuándo empezó para que, si render() repinta la
// pantalla a media animación, siga por donde iba en vez de cortarse o repetirse.
function setFx(kind, index = state.index) {
  state.fx = { kind, index, at: performance.now() };
  playFx(kind, state.round[index]);
}

// Fuegos artificiales de cada respuesta: emojis y banderitas que salen volando desde la postal,
// un destello de color y, si fallas, un temblor de pantalla. Vive en una capa aparte (#fx-layer)
// para que los repintados de render() no la corten.
// Quita lo que aún esté volando, para que no se arrastre a la pregunta siguiente.
const clearFx = () => document.getElementById("fx-layer")?.replaceChildren();

const FX_EMOJI = {
  ok: ["🎉", "🥳", "⭐", "🏅", "🏃", "🏆", "🔥", "👏", "✨", "🎊"],
  ko: ["💥", "😵", "❌", "🙈", "💀", "🧨", "😱", "🌪️"],
  retry: ["❌", "🤔", "😬"],
};
const FX_BIG = { ok: "🎉", ko: "💥" };

function playFx(kind, q) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.getElementById("fx-layer") || document.body.appendChild(el("div", { id: "fx-layer", "aria-hidden": "true" }));
  const card = document.querySelector(".postcard");
  const box = card ? card.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const rand = (min, max) => min + Math.random() * (max - min);
  const fly = (node, frames, options) => {
    layer.append(node);
    node.animate(frames, { fill: "both", ...options }).onfinish = () => node.remove();
  };

  // Destello de color en toda la pantalla.
  if (kind !== "retry") {
    fly(el("div", { class: `fx-flash ${kind}` }), [{ opacity: 0.45 }, { opacity: 0 }], { duration: 600, easing: "ease-out" });
    const big = el("span", { class: "fx-big", text: FX_BIG[kind], style: `left:${cx}px; top:${cy}px` });
    fly(
      big,
      [
        { transform: "translate(-50%, -50%) scale(0.2) rotate(-20deg)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1.25) rotate(8deg)", opacity: 1, offset: 0.3 },
        { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1, offset: 0.6 },
        { transform: "translate(-50%, -70%) scale(1.6) rotate(-6deg)", opacity: 0 },
      ],
      { duration: 1000, easing: "ease-out" }
    );
  }

  // Lluvia de emojis y banderitas desde la postal.
  const count = kind === "retry" ? 10 : 44;
  for (let i = 0; i < count; i++) {
    const isFlag = kind !== "retry" && q && i % 4 === 0;
    const node = isFlag
      ? picture(q.country, "fx-p")
      : el("span", { class: "fx-p", text: FX_EMOJI[kind][i % FX_EMOJI[kind].length] });
    node.style.left = `${cx + rand(-box.width / 3, box.width / 3)}px`;
    node.style.top = `${cy + rand(-box.height / 4, box.height / 4)}px`;
    node.style.fontSize = `${rand(1.4, 3.2)}rem`;
    const angle = rand(0, Math.PI * 2);
    const reach = kind === "retry" ? rand(60, 160) : rand(180, Math.max(innerWidth, innerHeight) * 0.6);
    const dx = Math.cos(angle) * reach;
    // Al acertar salen hacia arriba y caen; al fallar se desploman.
    const peak = kind === "ok" ? -Math.abs(Math.sin(angle) * reach) - rand(60, 220) : rand(-90, 30);
    const fall = kind === "ok" ? rand(200, 520) : rand(420, 900);
    const spin = rand(-720, 720);
    fly(
      node,
      [
        { transform: "translate(-50%, -50%) scale(0.2) rotate(0deg)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% + ${peak}px)) scale(1.2) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${peak + fall}px)) scale(0.9) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: rand(1100, 2200), delay: rand(0, 220), easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" }
    );
  }

  // Temblor de pantalla al fallar.
  if (kind === "ko") {
    app.animate(
      [0, -14, 12, -9, 7, -4, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 5 : -4}px) rotate(${x / 14}deg)` })),
      { duration: 520, easing: "ease-in-out" }
    );
  }
}

// ---------- Cronómetro ----------

// Se acabó el tiempo de la pregunta (solo, con cronómetro): cuenta como fallo.
function soloTimeUp(q) {
  q.timedOut = true;
  q.correct = false;
  q.points = 0;
  q.leftAtAnswer = 0;
  q.ms = SOLO_MS[state.level];
  setFx("ko");
  scheduleNext(AUTO_NEXT_KO);
  render();
}

// Marcador de la tanda con cronómetro: puntos que llevo, lo que vale la pregunta ahora y mi marca.
function renderSoloBar() {
  const s = t();
  const q = state.round[state.index];
  const live = q.correct === null;
  const left = live ? soloLeft(q) : q.leftAtAnswer || 0;
  const best = store.get("bestPoints", {})[scoreKey(state.level, true)];
  const side = (cls, name, value) =>
    el("div", { class: `mp-side ${cls}` }, [
      el("span", { class: "mp-name", text: name }),
      el("strong", { class: "mp-points", text: String(value) }),
      el("span", { class: "mp-status" }),
    ]);
  return el("div", { class: `mp-bar${live ? "" : " frozen"}`, id: "solo-bar" }, [
    side("me", s.soloPoints, roundPoints()),
    el("div", { class: "mp-center", title: s.mpValueHelp }, [
      el("span", { class: "mp-label", text: live ? s.mpWorth : s.mpEarned }),
      el("strong", { class: `mp-value${!live && !q.correct ? " zero" : ""}`, id: "solo-value", text: live ? String(soloValue(q)) : `+${q.points}` }),
      el("span", { class: "mp-timer", id: "solo-timer", role: "timer", text: live ? s.seconds(Math.ceil(left * SOLO_MS[state.level] / 1000)) : "" }),
    ]),
    side("rival", s.soloBest, best === undefined ? "–" : best),
    el("div", { class: "mp-track", "aria-hidden": "true" }, [
      el("div", { class: "mp-fill", id: "solo-fill", style: `transform: scaleX(${left})` }),
    ]),
  ]);
}

// Actualiza el valor en vivo, los segundos y la barra sin repintar toda la pantalla.
setInterval(() => {
  if (state.screen !== "quiz" || state.mp || !state.timed) return;
  const q = state.round[state.index];
  const value = document.getElementById("solo-value");
  if (!q || q.correct !== null || !value) return;
  const left = soloLeft(q);
  if (left <= 0) return soloTimeUp(q);
  const seconds = Math.ceil(left * SOLO_MS[state.level] / 1000);
  value.textContent = String(soloValue(q));
  document.getElementById("solo-timer").textContent = t().seconds(seconds);
  document.getElementById("solo-fill").style.transform = `scaleX(${left})`;
  document.getElementById("solo-bar").classList.toggle("low", seconds <= 5);
}, 50);

// Solo cuenta el tiempo que se tarda en responder: se detiene entre pregunta y pregunta.
function elapsedMs() {
  return state.round.reduce((sum, r) => sum + (r.correct !== null ? r.ms : r.startedAt ? performance.now() - r.startedAt : 0), 0);
}

function formatTime(ms, tenths = false) {
  const total = tenths ? Math.floor(ms / 100) / 10 : Math.floor(ms / 1000);
  const min = Math.floor(total / 60);
  const sec = total - min * 60;
  return `${min}:${sec < 10 ? "0" : ""}${tenths ? sec.toFixed(1) : sec}`;
}

function toggleTimer() {
  state.timer = !state.timer;
  store.set("timer", state.timer);
  render();
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

// ---------- Tandas ----------

function buildOptions(country, level) {
  if (level === "hard") return null;
  // Las opciones son siempre del mismo tema que la pregunta.
  const pool = TOPICS[country.topic].filter((c) =>
    c.code !== country.code && (level === "easy" ? inLevel(c, "easy") : c.continent === country.continent)
  );
  return shuffle([country, ...shuffle(pool).slice(0, 3)]);
}

function startRound(level) {
  // Cuántas veces ha salido cada entrada ("tema:código"). Por tema sale primero lo que menos se
  // ha visto, así nada se repite hasta haber pasado por todo el nivel; y cuando una entrada con
  // varios enunciados vuelve, toca el siguiente. Con varios temas se toma una pregunta de cada
  // uno por turnos y al final se barajan.
  const seen = store.get("seen", {});
  const times = (c) => seen[`${c.topic}:${c.code}`] || 0;
  const pools = shuffle(topicsInPlay()).map((topic) =>
    shuffle(TOPICS[topic].filter((c) => inLevel(c, level))).sort((a, b) => times(a) - times(b))
  );
  let picked = [];
  for (let i = 0; picked.length < ROUND_SIZE && i < ROUND_SIZE * pools.length; i++) {
    const item = pools[i % pools.length].shift();
    if (item) picked.push(item);
  }
  if (pools.length > 1) picked = shuffle(picked);
  picked = picked.map((c) => variantOf(c, times(c)));
  for (const c of picked) seen[`${c.topic}:${c.code}`] = times(c) + 1;
  store.set("seen", seen);

  clearFx();
  clearTimeout(autoNext);
  state.level = level;
  state.round = picked.map((country) => ({
    country,
    options: buildOptions(country, level),
    hints: 0,
    tries: [],
    given: null,
    correct: null,
    ms: 0,
    startedAt: 0,
  }));
  state.index = 0;
  state.newBest = false;
  state.fx = null;
  state.timed = state.timer;
  state.round[0].startedAt = performance.now();
  state.screen = "quiz";
  render();
}

function answer(given) {
  const q = state.round[state.index];
  if (q.correct !== null) return;
  if (q.options) {
    q.given = nameOf(given);
    q.givenCode = given.code;
    q.correct = given.code === q.country.code;
  } else if (given === null) {
    q.correct = false; // "No lo sé": se rinde sin gastar más intentos
  } else {
    q.tries.push(given.trim());
    q.given = given.trim();
    if (acceptedAnswers(q.country).has(normalize(given))) q.correct = true;
    else if (q.tries.length >= MAX_TRIES) q.correct = false;
  }
  if (q.correct === null) setFx("retry");
  else {
    q.ms = performance.now() - q.startedAt;
    if (!state.mp) {
      q.leftAtAnswer = soloLeft(q);
      q.points = !q.correct ? 0 : state.timed ? soloValue(q) : pointsFor(true, q.hints);
    }
    setFx(q.correct ? "ok" : "ko");
  }
  if (state.mp && q.correct !== null) mpSendAnswer(q);
  else if (q.correct !== null) scheduleNext(q.correct ? AUTO_NEXT_OK : AUTO_NEXT_KO);
  render();
}

// Jugando solo, la siguiente pregunta llega sola cuando termina la animación. Tras un fallo
// espera más, para que dé tiempo a leer la respuesta buena. «Siguiente» (o Enter) la adelanta.
const AUTO_NEXT_OK = 1700;
const AUTO_NEXT_KO = 3500;
let autoNext = 0;

function scheduleNext(ms) {
  clearTimeout(autoNext);
  autoNext = setTimeout(next, ms);
}

function useHint() {
  const q = state.round[state.index];
  if (q.correct !== null || q.hints >= MAX_HINTS) return;
  q.hints++;
  render();
}

function next() {
  if (state.mp) return; // en un duelo el servidor marca el ritmo
  const q = state.round[state.index];
  if (state.screen !== "quiz" || !q || q.correct === null) return;
  clearTimeout(autoNext);
  clearFx();
  if (state.index < state.round.length - 1) {
    state.index++;
    state.round[state.index].startedAt = performance.now();
  } else {
    const points = roundPoints();
    const best = store.get("bestPoints", {});
    const key = scoreKey(state.level, state.timed);
    if (best[key] === undefined || points > best[key]) {
      state.newBest = points > 0;
      store.set("bestPoints", { ...best, [key]: points });
    }
    state.screen = "results";
  }
  render();
}

function goHome() {
  clearTimeout(autoNext);
  if (mp.room) return mpLeave();
  state.screen = "home";
  render();
}

// ---------- Pantallas ----------

function renderHome() {
  const s = t();
  const best = store.get("bestPoints", {});
  return el("section", { class: "home" }, [
    el("p", { class: "kicker", text: s.kicker }),
    el("h1", { class: "hero", text: s.chooseLevel }),
    el("p", { class: "tagline", text: s.tagline }),
    el(
      "div",
      { class: "topics", role: "group", "aria-label": s.topicLabel },
      [...Object.keys(TOPICS), "mix"].map((topic) =>
        el("button", { class: `topic-tab${topic === "mix" ? " wide" : ""}`, type: "button", "aria-pressed": String(state.topic === topic), onclick: () => setTopic(topic) }, [
          el("span", { class: "topic-icon", "aria-hidden": "true", text: TOPIC_ICONS[topic] }),
          el("span", { text: s.topicNames[topic] }),
        ])
      )
    ),
    state.topic === "mix" &&
      el("div", { class: "mix-box" }, [
        el("span", { class: "duel-hint", text: s.mixHint }),
        el(
          "div",
          { class: "pills", role: "group", "aria-label": s.mixHint },
          Object.keys(TOPICS).map((topic) =>
            el("button", {
              class: "pill topic-pill",
              type: "button",
              "aria-pressed": String(state.mix.includes(topic)),
              text: `${TOPIC_ICONS[topic]} ${s.topicNames[topic]}`,
              onclick: () => toggleMix(topic),
            })
          )
        ),
      ]),
    el("div", { class: "setting" }, [
      el("button", {
        class: "switch",
        type: "button",
        id: "timer-toggle",
        role: "switch",
        "aria-checked": String(state.timer),
        "aria-labelledby": "timer-label",
        "aria-describedby": "timer-desc",
        onclick: toggleTimer,
      }),
      el("div", { class: "setting-text", onclick: toggleTimer }, [
        el("span", { class: "setting-label", id: "timer-label", text: `⏱ ${s.timerLabel}` }),
        el("span", { class: "setting-desc", id: "timer-desc", text: s.timerDesc }),
      ]),
    ]),
    el(
      "div",
      { class: "levels" },
      LEVELS.map((level) =>
        el("button", { class: `level level-${level}`, type: "button", onclick: () => startRound(level) }, [
          el("span", { class: "ticket-main" }, [
            el("span", { class: "level-kicker", text: s.levels[level].kicker }),
            el("span", { class: "level-name", text: s.levels[level].name }),
            el("span", { class: "level-desc", text: tx("levelDesc")[level] }),
          ]),
          el("span", { class: "ticket-stub" }, [
            el("span", { class: "stub-km", "aria-hidden": "true", text: LEVEL_KM[level] }),
            el("span", { text: tx("countries")(items().filter((c) => inLevel(c, level)).length) }),
            el("strong", { text: best[scoreKey(level)] === undefined ? s.noBest : s.best(best[scoreKey(level)]) }),
          ]),
        ])
      )
    ),
    renderMpHome(),
  ]);
}

function hintText(q, i) {
  const s = t();
  const c = q.country;
  if (i === 0) return c.hint1 ? c.hint1[state.lang] : tx("continents")[c.continent];
  if (i === 1) return c.capital[state.lang];
  const name = nameOf(c);
  return s.letters(name[0].toUpperCase(), name.replace(/[^\p{L}]/gu, "").length);
}

function renderQuiz() {
  const s = t();
  const q = state.round[state.index];
  const answered = q.correct !== null;
  const isLast = state.index === state.round.length - 1;
  const hintsLeft = MAX_HINTS - q.hints;
  const retrying = !answered && q.tries.length > 0;
  const fx = state.fx && state.fx.index === state.index ? state.fx : null;

  let answerArea;
  if (q.options) {
    answerArea = el(
      "div",
      { class: "options" },
      q.options.map((c, i) => {
        let cls = "option";
        if (answered && c.code === q.country.code) cls += " is-correct";
        else if (answered && c.code === q.givenCode) cls += " is-wrong";
        return el("button", { class: cls, type: "button", disabled: answered, onclick: () => answer(c) }, [
          el("kbd", { text: String(i + 1) }),
          el("span", { text: nameOf(c) }),
        ]);
      })
    );
  } else {
    const input = el("input", {
      type: "text",
      id: "answer-input",
      placeholder: tx("typePlaceholder"),
      "aria-label": tx("typePlaceholder"),
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      disabled: answered,
    });
    if (answered) input.value = q.given;
    answerArea = el(
      "form",
      {
        class: "typed" + (retrying ? " retry" : "") + (answered ? (q.correct ? " is-correct" : " is-wrong") : ""),
        onsubmit: (e) => {
          e.preventDefault();
          const value = input.value;
          if (!value.trim()) return;
          input.value = "";
          answer(value);
        },
      },
      [
        el("span", { class: "tries", text: s.attempt(Math.min(q.tries.length + (answered ? 0 : 1), MAX_TRIES), MAX_TRIES) }),
        input,
        el("button", { class: "btn primary", type: "submit", disabled: answered, text: s.check }),
        el("button", { class: "btn ghost", type: "button", disabled: answered, text: s.skip, onclick: () => answer(null) }),
      ]
    );
  }

  const hints = el(
    "ul",
    { class: "hints", "aria-live": "polite" },
    Array.from({ length: q.hints }, (_, i) =>
      el("li", {}, [el("span", { class: "hint-label", text: tx("hintLabels")[i] }), el("span", { text: hintText(q, i) })])
    )
  );

  return el("section", { class: fx ? `quiz fx-${fx.kind}` : "quiz", style: fx && `--fx-t: ${Math.round(performance.now() - fx.at)}ms` }, [
    el("div", { class: "quiz-head" }, [
      el("span", { class: `badge level-${state.level}`, text: s.levels[state.level].name }),
      el("span", { class: "counter", text: s.question(state.index + 1, state.round.length) }),
      el("button", { class: "link", type: "button", text: s.quit, onclick: goHome }),
    ]),
    state.mp && renderMpBar(),
    !state.mp && state.timed && renderSoloBar(),
    el(
      "div",
      { class: "progress", "aria-hidden": "true" },
      state.round.map((r, i) => {
        let cls = "dot";
        if (r.correct === true) cls += " ok";
        else if (r.correct === false) cls += " ko";
        else if (i === state.index) cls += " now";
        if (i === state.index) cls += " cur";
        return el("span", { class: cls });
      })
    ),
    el("h2", { class: "prompt", text: tx("whichCountry") }),
    el("div", { class: "flag-box" + (answered && !q.correct ? " missed" : "") }, [
      el("div", { class: "postcard" }, [
        picture(q.country, "flag", tx("flagAlt")),
        answered && el("span", { class: `verdict ${q.correct ? "ok" : "ko"}`, "aria-hidden": "true", text: q.correct ? "✓" : "✗" }),
        fx && fx.kind === "ok" && el("span", { class: "fx-points", "aria-hidden": "true", text: `+${q.points}` }),
      ]),
      answered &&
        !q.correct &&
        el("p", { class: "reveal", role: "status" }, [
          el("span", { class: "reveal-label", text: q.timedOut ? s.timeUpShort : s.wrongShort }),
          el("strong", { class: "reveal-name", text: nameOf(q.country) }),
        ]),
    ]),
    hints,
    answerArea,
    el("div", { class: "quiz-foot" }, [
      el("button", {
        class: "btn hint-btn",
        type: "button",
        id: "hint-btn",
        disabled: answered || hintsLeft === 0,
        text: hintsLeft === 0 ? s.noHints : s.hint(hintsLeft),
        title: state.mp || state.timed ? s.mpValueHelp : s.hintCost,
        onclick: useHint,
      }),
      retrying &&
        el("p", {
          class: "feedback ko",
          role: "status",
          text: s.retry(q.tries[q.tries.length - 1], MAX_TRIES - q.tries.length),
        }),
      answered &&
        q.correct &&
        el("p", { class: "feedback ok", role: "status", text: `${s.correct} +${q.points}` }),
      answered && state.mp && renderMpWait(),
      answered &&
        !state.mp &&
        el("button", {
          class: "btn primary auto",
          style: `--auto-ms: ${q.correct ? AUTO_NEXT_OK : AUTO_NEXT_KO}ms`,
          type: "button",
          id: "next-btn",
          text: isLast ? s.seeResults : s.next,
          onclick: next,
        }),
    ]),
  ]);
}

function renderResults() {
  const s = t();
  const score = state.round.filter((r) => r.correct).length;
  const hintsUsed = state.round.reduce((sum, r) => sum + r.hints, 0);

  return el("section", { class: "results" }, [
    el("div", { class: `stamp ${score >= 3 ? "pass" : "fail"}` }, [
      el("span", { class: "stamp-top", text: "Trotamundos" }),
      el("h2", { class: "score", text: s.resultTitle(score) }),
      el("span", { class: "stamp-bottom", text: s.levels[state.level].name }),
    ]),
    el("p", { class: "result-msg", text: s.resultMsg[score] }),
    el("p", { class: "points", text: s.points(roundPoints()) }),
    el("p", { class: "result-meta" }, [
      el("span", { text: s.hintsUsed(hintsUsed) }),
      state.timed && el("span", { text: s.time(formatTime(elapsedMs(), true)) }),
      state.newBest && el("span", { class: "new-best", text: s.newBest }),
    ]),
    el("h3", { text: s.review }),
    el(
      "ul",
      { class: "review" },
      state.round.map((r) =>
        el("li", { class: r.correct ? "ok" : "ko" }, [
          picture(r.country, "thumb"),
          el("div", {}, [
            el("strong", { text: nameOf(r.country) }),
            clueLine(r.country),
            !r.correct && el("span", { class: "given", text: s.yourAnswer(reviewAnswer(r) || s.noAnswer) }),
            r.correct && r.tries.length > 1 && el("span", { class: "given", text: s.onTry(r.tries.length) }),
            state.timed && el("span", { class: "given", text: `⏱ ${formatTime(r.ms, true)}` }),
          ]),
          el("span", { class: "pts", text: `+${r.points || 0}` }),
          el("span", { class: "mark", "aria-hidden": "true", text: r.correct ? "✓" : "✗" }),
        ])
      )
    ),
    el("div", { class: "actions" }, [
      el("button", { class: "btn primary", type: "button", id: "again-btn", text: s.again, onclick: () => startRound(state.level) }),
      el("button", { class: "btn", type: "button", text: s.changeLevel, onclick: goHome }),
    ]),
  ]);
}

// En opción múltiple la respuesta dada se muestra en el idioma actual.
function reviewAnswer(r) {
  if (!r.givenCode) return r.tries.join(", ");
  return nameOf(TOPICS[r.country.topic].find((c) => c.code === r.givenCode));
}

function render() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll(".lang button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang));
  });

  const typed = document.getElementById("answer-input");
  const draft = typed && !typed.disabled ? typed.value : "";

  const screens = { home: renderHome, quiz: renderQuiz, results: renderResults, lobby: renderLobby, mpresults: renderMpResults };
  const active = document.activeElement && document.activeElement.id;
  const screen = screens[state.screen]();
  app.replaceChildren(screen);

  if (state.screen === "quiz") {
    const q = state.round[state.index];
    if (q.correct !== null) document.getElementById("next-btn")?.focus();
    else if (!q.options) {
      const input = document.getElementById("answer-input");
      input.value = draft;
      input.focus();
    }
  } else if (state.screen === "results") {
    document.getElementById("again-btn").focus({ preventScroll: true });
  } else if (active === "mp-name" || active === "mp-code" || active === "timer-toggle") {
    document.getElementById(active)?.focus();
  }
}

// ---------- Eventos globales ----------

document.querySelectorAll(".lang button").forEach((b) =>
  b.addEventListener("click", () => {
    state.lang = b.dataset.lang;
    store.set("lang", state.lang);
    render();
  })
);

document.getElementById("brand").addEventListener("click", goHome);

document.addEventListener("keydown", (e) => {
  if (state.screen !== "quiz" || e.metaKey || e.ctrlKey || e.altKey) return;
  const q = state.round[state.index];
  const answered = q.correct !== null;
  const typing = e.target instanceof HTMLInputElement;

  if (e.key === "Enter" && answered) {
    e.preventDefault();
    next();
  } else if (!answered && !typing) {
    if (q.options && /^[1-4]$/.test(e.key)) answer(q.options[Number(e.key) - 1]);
    else if (e.key.toLowerCase() === "h") useHint();
  }
});

render();
initMultiplayer();
