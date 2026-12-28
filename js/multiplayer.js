// Duelo en red, de 2 a 6 jugadores. El servidor (server.js) reparte las mismas preguntas a
// todos y envía el estado de la sala por Server-Sent Events; aquí se pinta ese estado. Con dos
// jugadores se ve como un mano a mano; con más, aparecen la tabla de posiciones y el podio.
// Usa state, store, el, t, render, COUNTRIES y nameOf de app.js (se carga antes que app.js,
// pero solo los usa cuando ya existen).
const mp = {
  available: false,
  urls: [],
  name: "",
  level: "easy",
  topics: null, // temas elegidos para la sala que voy a crear; null = el tema que tengo en pantalla
  size: 5, // preguntas por partida de la sala que voy a crear
  joinCode: "",
  error: null,
  busy: false,
  room: null, // código de la sala en la que estoy
  token: null,
  slot: null, // mi id de jugador dentro de la sala
  snap: null, // último estado recibido
  game: -1,
  deadline: 0,
  events: null,
  ticker: null,
  unloading: false,
  version: null,
  celebrated: -1, // último duelo cuyo cartel final ya se mostró
  copied: null, // enlace de la sala recién copiado (para avisar un momento en el botón)
};

window.addEventListener("beforeunload", () => (mp.unloading = true));
window.addEventListener("pagehide", () => (mp.unloading = true));

async function mpApi(path, body) {
  try {
    const res = await fetch(path, {
      method: body ? "POST" : "GET",
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    return { ok: res.ok, status: res.status, data: await res.json() };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

async function initMultiplayer() {
  mp.name = store.get("name", "");
  const savedTopics = store.get("mpTopics", null);
  if (Array.isArray(savedTopics)) mp.topics = savedTopics.filter((x) => TOPICS[x]);
  if (MP_SIZES.includes(store.get("mpSize", 5))) mp.size = store.get("mpSize", 5);
  mp.joinCode = (new URLSearchParams(location.search).get("room") || "").toUpperCase().slice(0, 4);

  const info = await mpApi("/api/info");
  if (!info.ok) return;
  mp.available = true;
  mp.urls = info.data.urls || [];
  mp.version = info.data.version;

  // Si se recargó la página en mitad de un duelo, se vuelve a la sala.
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem("flagstudy.room"));
  } catch {
    /* sin sesión guardada */
  }
  if (saved) {
    const check = await mpApi(`/api/rooms/${saved.code}/check?player=${saved.token}`);
    if (check.ok) return mpConnect(saved.code, saved.token, check.data.slot);
    sessionStorage.removeItem("flagstudy.room");
  }
  render();
}

async function mpEnter(path, body) {
  if (mp.busy) return;
  const s = t();
  mp.busy = true;
  mp.error = null;
  store.set("name", mp.name.trim());
  const res = await mpApi(path, { ...body, name: mp.name.trim() || s.mpDefaultName, streak: store.get("streak", 0) });
  mp.busy = false;
  if (res.ok) return mpConnect(res.data.code, res.data.player, res.data.slot);
  mp.error = res.status === 404 ? "mpNotFound" : res.status === 409 ? (res.data.error === "started" ? "mpStarted" : "mpFull") : "mpError";
  render();
}

// Temas de la sala que se va a crear: los elegidos en las pastillas o, si no se han tocado,
// el tema que está seleccionado arriba.
const mpTopics = () => (mp.topics && mp.topics.length ? mp.topics : topicsInPlay());
function mpToggleTopic(topic) {
  const now = mpTopics();
  const next = now.includes(topic) ? now.filter((x) => x !== topic) : [...now, topic];
  if (!next.length) return; // siempre queda al menos uno
  mp.topics = Object.keys(TOPICS).filter((x) => next.includes(x));
  store.set("mpTopics", mp.topics);
  render();
}
function mpAllTopics() {
  mp.topics = Object.keys(TOPICS);
  store.set("mpTopics", mp.topics);
  render();
}
// "Banderas", "Banderas + Literatura" o "Todos los temas".
function mpTopicsLabel(topics) {
  const s = t();
  return topics.length === Object.keys(TOPICS).length ? s.allTopicsLong : topics.map((x) => s.topicNames[x]).join(" + ");
}

const MP_SIZES = [5, 10, 15];
const mpCreate = () => mpEnter("/api/rooms", { level: mp.level, topics: mpTopics(), size: mp.size });
const mpJoin = () => {
  if (mp.joinCode.length === 4) mpEnter(`/api/rooms/${mp.joinCode}/join`, {});
};

function mpConnect(code, token, slot) {
  Object.assign(mp, { room: code, token, slot, game: -1, snap: null, error: null });
  sessionStorage.setItem("flagstudy.room", JSON.stringify({ code, token }));
  history.replaceState(null, "", location.pathname);
  mp.events = new EventSource(`/api/rooms/${code}/events?player=${token}`);
  mp.events.onmessage = (e) => mpOnSnapshot(JSON.parse(e.data));
  mp.events.onerror = () => {
    // Al recargar o cerrar la pestaña el navegador corta la conexión: eso no es abandonar la sala.
    if (!mp.unloading && mp.events && mp.events.readyState === EventSource.CLOSED) mpLeave("mpLost");
  };
  mp.ticker = setInterval(mpTick, 50);
}

function mpLeave(error) {
  if (mp.room && mp.token) mpApi(`/api/rooms/${mp.room}/leave`, { player: mp.token }); // libera mi sitio en la sala de espera
  if (mp.events) mp.events.close();
  clearInterval(mp.ticker);
  sessionStorage.removeItem("flagstudy.room");
  Object.assign(mp, { room: null, token: null, slot: null, snap: null, game: -1, events: null, joinCode: "" });
  mp.error = typeof error === "string" ? error : null;
  state.mp = false;
  state.screen = "home";
  render();
}

function mpOnSnapshot(snap) {
  // La app cambió desde que se cargó esta pestaña: se recarga y vuelve sola a la sala.
  if (mp.version && snap.version && snap.version !== mp.version) {
    mp.unloading = true;
    return location.reload();
  }
  mp.snap = snap;
  const me = mpMe();
  if (!me) return mpLeave("mpLost"); // la partida empezó sin mí (estaba desconectado)
  store.set("streak", me.streak); // la racha se conserva entre salas
  mp.deadline = performance.now() + snap.remainingMs;

  if (snap.phase === "lobby") {
    state.screen = "lobby";
    return render();
  }

  const fresh = snap.game !== mp.game;
  if (fresh) {
    mp.game = snap.game;
    state.mp = true;
    state.timed = false; // el duelo ya tiene su propia cuenta atrás
    state.fx = null;
    state.level = snap.level;
    state.round = snap.round.map((q) => ({
      country: variantOf(TOPICS[q.topic].find((c) => c.code === q.code), q.v),
      options: q.options && q.options.map((code) => TOPICS[q.topic].find((c) => c.code === code)),
      hints: 0,
      tries: [],
      given: null,
      correct: null,
    }));
  }

  // El servidor manda: si ya tiene mi respuesta (o se me acabó el tiempo), se refleja aquí.
  me.answers.forEach((a, i) => {
    const q = state.round[i];
    if (!a || !q) return;
    // Respuesta que no di yo (se acabó el tiempo): también se anima, salvo al volver a la sala.
    if (q.correct === null && !fresh && i === snap.index) setFx(a.correct ? "ok" : "ko", i);
    if (q.correct === null && a.timeout) setFx("ko", i); // se acabó el tiempo sin responder
    q.correct = a.correct;
    q.points = a.points;
    q.timedOut = !!a.timeout;
    if (q.given === null) q.given = a.given;
  });

  if (state.index !== snap.index || fresh) clearFx();
  state.index = snap.index;
  state.screen = snap.phase === "done" ? "mpresults" : "quiz";
  render();
  if (snap.phase === "done" && mp.celebrated !== snap.game) {
    mp.celebrated = snap.game;
    mpPlayOutcome(mpOutcome());
  }
}

// Frases del final del duelo (van en inglés en los dos idiomas: son el chiste).
const MP_OUTCOME = {
  win: { text: "You won the internet", emoji: "🏆🌐", rain: ["🏆", "🌐", "👑", "🎉", "💻", "✨", "🥇", "🚀"] },
  lose: { text: "You was cooked", emoji: "🍳🔥", rain: ["🍳", "🔥", "🥵", "💀", "🧯", "🍗", "♨️", "😭"] },
  tie: { text: "Nobody got cooked", emoji: "🤝", rain: ["🤝", "😐", "⚖️", "🫱", "🫲"] },
};

function mpOutcome() {
  // Gano si quedo primero en solitario; empato si comparto el primer puesto.
  const diff = mpScore(mpMe()) - Math.max(...mpOthers().map((p) => mpScore(p)));
  return diff > 0 ? "win" : diff < 0 ? "lose" : "tie";
}

// Cartel a pantalla completa al terminar el duelo: la frase cae de golpe, llueven emojis
// (suben si ganas, caen si pierdes) y a los 3 segundos se aparta para dejar ver los resultados.
function mpPlayOutcome(outcome) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const info = MP_OUTCOME[outcome];
  const layer = document.getElementById("fx-layer") || document.body.appendChild(el("div", { id: "fx-layer", "aria-hidden": "true" }));
  const rand = (min, max) => min + Math.random() * (max - min);
  const total = 3200;

  const banner = el("div", { class: `fx-outcome ${outcome}` }, [
    el("span", { class: "fx-outcome-emoji", text: info.emoji }),
    el("strong", { class: "fx-outcome-text", text: info.text }),
  ]);
  layer.append(banner);
  banner.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: total, fill: "both" }).onfinish = () =>
    banner.remove();
  const slam =
    outcome === "lose"
      ? [
          { transform: "translateY(-120vh) rotate(-14deg)" },
          { transform: "translateY(0) rotate(5deg)", offset: 0.18 },
          { transform: "translateY(-26px) rotate(-3deg)", offset: 0.26 },
          { transform: "translateY(0) rotate(2deg)", offset: 0.34 },
          { transform: "translateY(8px) rotate(-2deg) scale(0.98)", offset: 0.7 },
          { transform: "translateY(40px) rotate(6deg) scale(0.9)" },
        ]
      : [
          { transform: "scale(6) rotate(-18deg)" },
          { transform: "scale(0.85) rotate(4deg)", offset: 0.16 },
          { transform: "scale(1.12) rotate(-3deg)", offset: 0.26 },
          { transform: "scale(1) rotate(0deg)", offset: 0.36 },
          { transform: "scale(1.06) rotate(1.5deg)", offset: 0.7 },
          { transform: "scale(1.5) rotate(-4deg)" },
        ];
  banner.firstChild.animate(slam, { duration: total, fill: "both", easing: "ease-out" });
  banner.lastChild.animate(slam, { duration: total, fill: "both", easing: "ease-out", delay: 90 });

  for (let i = 0; i < 70; i++) {
    const up = outcome === "win";
    const node = el("span", { class: "fx-p", text: info.rain[i % info.rain.length] });
    node.style.left = `${rand(0, 100)}vw`;
    node.style.top = up ? "105vh" : "-10vh";
    node.style.fontSize = `${rand(1.6, 3.6)}rem`;
    layer.append(node);
    const travel = (up ? -1 : 1) * rand(90, 125);
    node.animate(
      [
        { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
        { transform: `translate(${rand(-18, 18)}vw, ${travel}vh) rotate(${rand(-540, 540)}deg)`, opacity: 0.9 },
      ],
      { duration: rand(1600, 3000), delay: rand(0, 1400), fill: "both", easing: up ? "ease-out" : "ease-in" }
    ).onfinish = () => node.remove();
  }
}

function mpSendAnswer(q) {
  q.points = q.correct ? mpValue(q.hints) : 0; // estimación local; el servidor confirma el valor
  q.leftAtAnswer = mpTimeLeft();
  mpApi(`/api/rooms/${mp.room}/answer`, {
    player: mp.token,
    index: state.index,
    correct: q.correct,
    hints: q.hints,
    tries: q.tries.length,
    given: q.given || "",
  });
}

// Actualiza el cronómetro, el valor en vivo y la barra sin repintar toda la pantalla.
function mpTick() {
  const timer = document.getElementById("mp-timer");
  if (!timer || !mp.snap || mp.snap.phase !== "question") return;
  const q = state.round[state.index];
  if (q.correct !== null) return; // ya respondí: el marcador queda congelado en lo que gané
  const left = mpTimeLeft();
  const seconds = Math.ceil(left * mp.snap.totalMs / 1000);
  timer.textContent = t().seconds(seconds);
  document.getElementById("mp-value").textContent = String(mpValue(q.hints));
  const fill = document.getElementById("mp-fill");
  fill.style.transform = `scaleX(${left})`;
  document.getElementById("mp-bar").classList.toggle("low", seconds <= 5);
}

// "🔥 3 victorias seguidas", "🧊 2 derrotas seguidas" o nada si no hay racha.
function mpStreakText(streak) {
  const s = t();
  if (streak > 0) return `🔥 ${s.streakWins(streak)}`;
  if (streak < 0) return `🧊 ${s.streakLosses(-streak)}`;
  return "";
}

const mpMe = () => mp.snap.players.find((p) => p.id === mp.slot);
const mpOthers = () => mp.snap.players.filter((p) => p.id !== mp.slot);
const mpRival = () => mpOthers()[0]; // en un mano a mano, la otra persona
const mpLabel = (p) => (p.id === mp.slot ? t().you : p.name);

// Tabla de posiciones: de más a menos puntos; quienes empatan comparten puesto.
// skipIndex: pregunta de los demás que aún no se cuenta (ver mpScore).
function mpRanking(skipIndex = -1) {
  const rows = mp.snap.players.map((p) => ({ p, points: mpScore(p, p.id === mp.slot ? -1 : skipIndex) }));
  rows.sort((a, b) => b.points - a.points);
  rows.forEach((r, i) => (r.place = i > 0 && r.points === rows[i - 1].points ? rows[i - 1].place : i + 1));
  return rows;
}
// Valor de la bandera en juego: empieza en 200 y baja de forma continua hasta 0 con el
// cronómetro; cada pista le quita un 25 %. El servidor usa la misma fórmula (questionValue en
// server.js) y su resultado es el que cuenta.
const MP_MAX_POINTS = 200;
const mpTimeLeft = () => Math.min(1, Math.max(0, (mp.deadline - performance.now()) / mp.snap.totalMs));
const mpValue = (hints) => Math.round(MP_MAX_POINTS * mpTimeLeft() * (1 - 0.25 * hints));

// skipIndex: pregunta que aún no se cuenta (la del rival mientras la ronda sigue abierta).
const mpScore = (p, skipIndex = -1) =>
  p.answers.reduce((sum, a, i) => sum + (a && i !== skipIndex ? a.points : 0), 0);
const mpHints = (p) => p.answers.reduce((sum, a) => sum + (a ? a.hints : 0), 0);

// ---------- Pantallas ----------

function renderMpHome() {
  const s = t();
  if (!mp.available) {
    return el("section", { class: "duel" }, [
      el("h3", { text: s.mpTitle }),
      el("p", { class: "duel-note", text: s.mpUnavailable }),
    ]);
  }
  const nameInput = el("input", {
    type: "text",
    id: "mp-name",
    maxlength: "20",
    autocomplete: "off",
    placeholder: s.mpDefaultName,
    oninput: (e) => (mp.name = e.target.value),
  });
  nameInput.value = mp.name;
  const codeInput = el("input", {
    type: "text",
    id: "mp-code",
    maxlength: "4",
    autocomplete: "off",
    autocapitalize: "characters",
    spellcheck: "false",
    placeholder: "ABCD",
    "aria-label": s.mpCode,
    oninput: (e) => (mp.joinCode = e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, "")),
  });
  codeInput.value = mp.joinCode;

  return el("section", { class: "duel" }, [
    el("h3", { text: s.mpTitle }),
    el("p", { class: "duel-note", text: s.mpIntro }),
    store.get("streak", 0) !== 0 && el("p", { class: "streaks left", text: s.yourStreak(mpStreakText(store.get("streak", 0))) }),
    el("label", { class: "field" }, [el("span", { text: s.mpName }), nameInput]),
    el("div", { class: "duel-grid" }, [
      el("div", { class: "duel-box" }, [
        el("span", { class: "field-label", text: s.mpNew }),
        el("span", { class: "duel-hint", text: s.mpTopics }),
        el("div", { class: "pills", role: "group", "aria-label": s.mpTopics }, [
          ...Object.keys(TOPICS).map((topic) =>
            el("button", {
              class: "pill topic-pill",
              type: "button",
              "aria-pressed": String(mpTopics().includes(topic)),
              text: `${TOPIC_ICONS[topic]} ${s.topicNames[topic]}`,
              onclick: () => mpToggleTopic(topic),
            })
          ),
          el("button", {
            class: "pill topic-pill",
            type: "button",
            "aria-pressed": String(mpTopics().length === Object.keys(TOPICS).length),
            text: `🎲 ${s.allTopics}`,
            onclick: mpAllTopics,
          }),
        ]),
        el("span", { class: "duel-hint", text: s.mpSize }),
        el(
          "div",
          { class: "pills", role: "group", "aria-label": s.mpSize },
          MP_SIZES.map((n) =>
            el("button", {
              class: "pill topic-pill",
              type: "button",
              "aria-pressed": String(mp.size === n),
              text: String(n),
              onclick: () => {
                mp.size = n;
                store.set("mpSize", n);
                render();
              },
            })
          )
        ),
        el("span", { class: "duel-hint", text: s.mpLevel }),
        el(
          "div",
          { class: "pills", role: "group", "aria-label": s.mpNew },
          LEVELS.map((level) =>
            el("button", {
              class: `pill level-${level}`,
              type: "button",
              "aria-pressed": String(mp.level === level),
              text: s.levels[level].name,
              onclick: () => {
                mp.level = level;
                render();
              },
            })
          )
        ),
        el("button", { class: "btn primary", type: "button", text: s.mpCreate, disabled: mp.busy, onclick: mpCreate }),
      ]),
      el(
        "form",
        {
          class: "duel-box",
          onsubmit: (e) => {
            e.preventDefault();
            mpJoin();
          },
        },
        [
          el("label", { class: "field-label", for: "mp-code", text: s.mpHaveCode }),
          codeInput,
          el("button", { class: "btn", type: "submit", text: s.mpJoin, disabled: mp.busy }),
        ]
      ),
    ]),
    mp.error && el("p", { class: "feedback ko", role: "alert", text: s[mp.error] }),
  ]);
}

// Copia el enlace de la sala. navigator.clipboard solo existe en https o localhost; en la red
// local (http) se recurre al método antiguo de seleccionar un campo de texto y copiar.
async function mpCopyLink(url) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(url);
    ok = true;
  } catch {
    const field = document.body.appendChild(el("textarea", { readonly: true, style: "position: fixed; opacity: 0" }));
    field.value = url;
    field.select();
    try {
      ok = document.execCommand("copy");
    } catch {
      /* sin permiso para copiar: la dirección sigue a la vista para copiarla a mano */
    }
    field.remove();
  }
  if (!ok) return;
  mp.copied = url;
  render();
  setTimeout(() => {
    if (mp.copied !== url) return;
    mp.copied = null;
    if (state.screen === "lobby") render();
  }, 2000);
}

// Abre el menú de compartir del teléfono (WhatsApp, mensajes...). Si se cancela, no pasa nada.
function mpShareLink(url) {
  navigator.share({ title: "Trotamundos", text: t().shareText, url }).catch(() => {});
}

function renderLobby() {
  const s = t();
  const snap = mp.snap;
  // En la computadora que arranca el juego se enseñan sus direcciones de red local; si la
  // página se abrió desde otra dirección (un hosting, un túnel), la que vale es esa.
  const atHome = /^(localhost|127\.|\[::1\])/.test(location.host);
  const urls = atHome && mp.urls.length ? mp.urls : [location.origin];
  const present = snap.players.filter((p) => p.connected).length;
  const host = snap.players.find((p) => p.id === snap.host);
  const amHost = snap.host === mp.slot;
  let note = s.lobbyWaitHost(host ? host.name : "…");
  if (amHost) note = present < 2 ? s.lobbyNeedMore : s.lobbyReady;

  return el("section", { class: "lobby" }, [
    el("p", { class: "kicker", text: `${s.mpTitle} · ${mpTopicsLabel(snap.topics)} · ${s.levels[snap.level].name} · ${s.mpQuestions(snap.size)}` }),
    el("h1", { class: "hero", text: s.lobbyTitle }),
    el("div", { class: "room-code", "aria-label": s.mpCode }, [...mp.room].map((ch) => el("span", { text: ch }))),
    el("p", { text: s.lobbyShare }),
    el(
      "ul",
      { class: "share" },
      urls.map((u) => {
        const link = `${u}/?room=${mp.room}`;
        return el("li", {}, [
          el("code", { text: link }),
          el("span", { class: "share-actions" }, [
            el("button", { class: "btn small", type: "button", text: mp.copied === link ? s.copied : s.copyLink, onclick: () => mpCopyLink(link) }),
            navigator.share && el("button", { class: "btn small", type: "button", text: s.shareLink, onclick: () => mpShareLink(link) }),
          ]),
        ]);
      })
    ),
    el("p", { class: "duel-note", text: s.lobbyOrCode(mp.room) }),
    el("h3", { text: s.lobbyPlayers(snap.players.length, snap.maxPlayers) }),
    el(
      "ul",
      { class: "roster" },
      snap.players.map((p) =>
        el("li", { class: p.connected ? "" : "gone" }, [
          el("span", { class: "roster-name", text: p.name }),
          p.id === mp.slot && el("span", { class: "roster-tag", text: s.you }),
          p.id === snap.host && el("span", { class: "roster-tag host", text: s.lobbyHost }),
          !p.connected && el("span", { class: "roster-tag", text: s.mpGoneShort }),
        ])
      )
    ),
    el("p", { class: "duel-note", role: "status", text: note }),
    el("div", { class: "actions" }, [
      amHost &&
        el("button", {
          class: "btn primary",
          type: "button",
          id: "start-btn",
          text: s.lobbyStart,
          disabled: present < 2,
          onclick: () => mpApi(`/api/rooms/${mp.room}/start`, { player: mp.token }),
        }),
      el("button", { class: "btn", type: "button", text: s.cancel, onclick: mpLeave }),
    ]),
  ]);
}

// Marcador y cuenta atrás, encima de la pregunta. A la derecha va el rival (o, si hay varios,
// el mejor de los demás) y, con más de dos jugadores, debajo la tabla de posiciones.
function renderMpBar() {
  const s = t();
  const snap = mp.snap;
  const me = mpMe();
  const others = mpOthers();
  const duo = others.length === 1;
  const hideCurrent = snap.phase === "question" ? snap.index : -1;
  const mine = mpScore(me);
  const best = others.map((p) => ({ p, points: mpScore(p, hideCurrent) })).sort((a, b) => b.points - a.points)[0];
  const rival = best.p;
  const theirs = best.points;

  let status = "";
  if (duo) {
    if (!rival.connected) status = s.mpGoneShort;
    else if (snap.phase === "question") status = rival.answers[snap.index] ? s.mpAnswered(rival.name) : s.mpThinking(rival.name);
  } else if (snap.phase === "question") {
    status = s.mpAnsweredCount(others.filter((p) => p.answers[snap.index]).length, others.length);
  }

  const side = (cls, name, points, leading, note, streak) =>
    el("div", { class: `mp-side ${cls}${leading ? " lead" : ""}` }, [
      el("span", { class: "mp-name", text: name }),
      el("span", { class: `mp-streak ${streak < 0 ? "cold" : ""}`, text: mpStreakText(streak) }),
      el("strong", { class: "mp-points", text: String(points) }),
      el("span", { class: "mp-status", text: note }),
    ]);

  // Centro: cuánto vale la pregunta ahora mismo. Al responder se congela en lo que gané.
  const q = state.round[snap.index];
  const live = snap.phase === "question" && q.correct === null;
  const left = live ? mpTimeLeft() : q.correct ? q.leftAtAnswer || 0 : 0;
  let value = "VS";
  let label = "";
  if (live) {
    value = String(mpValue(q.hints));
    label = s.mpWorth;
  } else if (snap.phase === "question" || q.correct !== null) {
    value = q.correct ? `+${q.points}` : "+0";
    label = s.mpEarned;
  }

  const bar = el("div", { class: `mp-bar${live ? "" : " frozen"}`, id: "mp-bar" }, [
    side("me", s.you, mine, mine > theirs, mine > theirs ? s.mpLeading : "", me.streak),
    el("div", { class: "mp-center", title: s.mpValueHelp }, [
      el("span", { class: "mp-label", text: label }),
      el("strong", { class: `mp-value${!live && q.correct === false ? " zero" : ""}`, id: "mp-value", text: value }),
      el("span", { class: "mp-timer", id: "mp-timer", text: live ? s.seconds(Math.ceil(snap.remainingMs / 1000)) : "" }),
    ]),
    side("rival", rival.name, theirs, theirs > mine, status, rival.streak),
    el("div", { class: "mp-track", "aria-hidden": "true" }, [
      el("div", { class: "mp-fill", id: "mp-fill", style: `transform: scaleX(${left})` }),
    ]),
  ]);
  if (duo) return bar;

  return el("div", {}, [
    bar,
    el(
      "ol",
      { class: "mp-board" },
      mpRanking(hideCurrent).map((r) =>
        el("li", { class: `${r.p.id === mp.slot ? "me" : ""}${r.p.connected ? "" : " gone"}` }, [
          el("span", { class: "mp-board-place", text: `${r.place}.` }),
          el("span", { class: "mp-board-name", text: mpLabel(r.p) }),
          el("strong", { text: String(r.points) }),
          snap.phase === "question" && r.p.answers[snap.index] && el("span", { class: "mp-board-done", title: s.mpAnswered(r.p.name), text: "✓" }),
        ])
      )
    ),
  ]);
}

// Lo que se ve en vez del botón "Siguiente": esperar a los demás o ver cómo les fue.
function renderMpWait() {
  const s = t();
  const snap = mp.snap;
  const others = mpOthers();
  let text;
  if (others.length === 1) {
    const rival = others[0];
    const a = rival.answers[snap.index];
    if (snap.phase === "question" || !a) text = s.mpWaiting(rival.name);
    else if (a.correct) text = s.mpRivalRight(rival.name);
    else text = a.timeout ? s.mpRivalTimeout(rival.name) : s.mpRivalWrong(rival.name);
  } else if (snap.phase === "question") {
    text = s.mpWaitingCount(others.filter((p) => p.connected && !p.answers[snap.index]).length);
  } else {
    const right = snap.players.filter((p) => p.answers[snap.index] && p.answers[snap.index].correct).length;
    text = s.mpRevealCount(right, snap.players.length);
  }
  return el("p", { class: "mp-wait", role: "status", text });
}

function renderMpResults() {
  const s = t();
  const snap = mp.snap;
  const me = mpMe();
  const others = mpOthers();
  const duo = others.length === 1;
  const ranking = mpRanking();
  const myRow = ranking.find((r) => r.p.id === mp.slot);
  const mine = myRow.points;
  const outcome = mpOutcome();
  const columns = [me, ...others];
  const gone = others.filter((p) => !p.connected);
  const mark = (a) =>
    a
      ? el("span", { class: `mark ${a.correct ? "ok" : "ko"}` }, [
          // En pantallas estrechas con muchos jugadores solo cabe la marca; los puntos van en el podio.
          el("span", { class: "mark-pts", text: a.correct ? `+${a.points}` : "✗" }),
          el("span", { class: "mark-tick", "aria-hidden": "true", text: a.correct ? "✓" : "✗" }),
        ])
      : el("span", { class: "mark", text: "–" });

  // Mano a mano: marcador y datos de los dos. Con más jugadores: podio con todos.
  const summary = duo
    ? [
        el("p", { class: "result-msg", text: `${s.you} ${s.points(mine)} · ${others[0].name} ${s.points(mpScore(others[0]))}` }),
        el("p", { class: "result-meta" }, columns.map((p) => el("span", { text: `${mpLabel(p)}: ${s.hintsUsed(mpHints(p))}` }))),
        el("p", { class: "streaks" }, columns.map((p) => el("span", { text: `${mpLabel(p)}: ${mpStreakText(p.streak) || s.streakNone}` }))),
      ]
    : [
        el(
          "ol",
          { class: "podium" },
          ranking.map((r) =>
            el("li", { class: r.p.id === mp.slot ? "me" : "" }, [
              el("span", { class: "podium-place", text: ["🥇", "🥈", "🥉"][r.place - 1] || `${r.place}.` }),
              el("div", {}, [
                el("strong", { text: mpLabel(r.p) }),
                el("span", { class: "given", text: [s.hintsUsed(mpHints(r.p)), mpStreakText(r.p.streak)].filter(Boolean).join(" · ") }),
              ]),
              el("span", { class: "podium-points", text: s.points(r.points) }),
            ])
          )
        ),
      ];

  return el("section", { class: "results" }, [
    el("div", { class: `stamp ${outcome === "lose" ? "fail" : "pass"}` }, [
      el("span", { class: "stamp-top", text: s.levels[snap.level].name }),
      el("h2", { class: "score outcome", text: duo || outcome !== "lose" ? s[outcome] : s.place(myRow.place) }),
      el("span", { class: "stamp-bottom", text: duo ? `${mine} – ${mpScore(others[0])}` : s.points(mine) }),
    ]),
    el("p", { class: `outcome-line ${outcome}`, text: `${MP_OUTCOME[outcome].text} ${MP_OUTCOME[outcome].emoji}` }),
    ...summary,
    el("p", { class: "duel-note", text: s.mpValueHelp }),
    el("h3", { text: s.review }),
    el("div", { class: "versus-scroll" }, [
      el("ul", { class: `review versus${duo ? "" : " many"}` }, [
        el("li", { class: "versus-head", "aria-hidden": "true" }, [
          el("span", { class: "grow" }),
          ...columns.map((p) => el("span", { class: "who", text: mpLabel(p) })),
        ]),
        ...state.round.map((r, i) =>
          el("li", {}, [
            picture(r.country, "thumb"),
            el("div", {}, [el("strong", { text: nameOf(r.country) }), clueLine(r.country)]),
            ...columns.map((p) => el("span", { class: "who" }, [mark(p.answers[i])])),
          ])
        ),
      ]),
    ]),
    ...gone.map((p) => el("p", { class: "feedback ko", text: s.mpGone(p.name) })),
    el("div", { class: "actions" }, [
      el("button", {
        class: "btn primary",
        type: "button",
        id: "again-btn",
        text: s.rematch,
        disabled: gone.length === others.length,
        onclick: () => mpApi(`/api/rooms/${mp.room}/rematch`, { player: mp.token }),
      }),
      el("button", { class: "btn", type: "button", text: s.quit, onclick: mpLeave }),
    ]),
  ]);
}
