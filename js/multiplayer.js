// Duelo en red local. El servidor (server.js) reparte las mismas 5 banderas a los dos
// jugadores y envía el estado de la sala por Server-Sent Events; aquí se pinta ese estado.
// Usa state, store, el, t, render, COUNTRIES y nameOf de app.js (se carga antes que app.js,
// pero solo los usa cuando ya existen).
const mp = {
  available: false,
  urls: [],
  name: "",
  level: "easy",
  joinCode: "",
  error: null,
  busy: false,
  room: null, // código de la sala en la que estoy
  token: null,
  slot: null,
  snap: null, // último estado recibido
  game: -1,
  deadline: 0,
  events: null,
  ticker: null,
  unloading: false,
  version: null,
  celebrated: -1, // último duelo cuyo cartel final ya se mostró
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
  mp.error = res.status === 404 ? "mpNotFound" : res.status === 409 ? "mpFull" : "mpError";
  render();
}

const mpCreate = () => mpEnter("/api/rooms", { level: mp.level, topic: state.topic });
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
  store.set("streak", snap.players[mp.slot].streak); // la racha se conserva entre salas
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
    state.topic = snap.topic; // el tema lo fija quien creó la sala
    state.round = snap.round.map((q) => ({
      country: TOPICS[snap.topic].find((c) => c.code === q.code),
      options: q.options && q.options.map((code) => TOPICS[snap.topic].find((c) => c.code === code)),
      hints: 0,
      tries: [],
      given: null,
      correct: null,
    }));
  }

  // El servidor manda: si ya tiene mi respuesta (o se me acabó el tiempo), se refleja aquí.
  snap.players[mp.slot].answers.forEach((a, i) => {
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
  const diff = mpScore(mp.snap.players[mp.slot]) - mpScore(mpRival());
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

const mpRival = () => mp.snap.players[1 - mp.slot];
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
        el("span", { class: "field-label", text: `${s.mpNew} · ${s.topicNames[state.topic]}` }),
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

function renderLobby() {
  const s = t();
  // En la computadora que arranca el juego se enseñan sus direcciones de red local; si la
  // página se abrió desde otra dirección (un hosting, un túnel), la que vale es esa.
  const atHome = /^(localhost|127\.|\[::1\])/.test(location.host);
  const urls = atHome && mp.urls.length ? mp.urls : [location.origin];
  return el("section", { class: "lobby" }, [
    el("p", { class: "kicker", text: `${s.mpTitle} · ${s.topicNames[mp.snap.topic]} · ${s.levels[mp.snap.level].name}` }),
    el("h1", { class: "hero", text: s.lobbyWaiting }),
    el("div", { class: "room-code", "aria-label": s.mpCode }, [...mp.room].map((ch) => el("span", { text: ch }))),
    el("p", { text: s.lobbyShare }),
    el("ul", { class: "share" }, urls.map((u) => el("li", {}, [el("code", { text: `${u}/?room=${mp.room}` })]))),
    el("p", { class: "duel-note", text: s.lobbyOrCode(mp.room) }),
    el("div", { class: "actions" }, [el("button", { class: "btn", type: "button", text: s.cancel, onclick: mpLeave })]),
  ]);
}

// Marcador y cuenta atrás, encima de la bandera.
function renderMpBar() {
  const s = t();
  const snap = mp.snap;
  const me = snap.players[mp.slot];
  const rival = mpRival();
  const hideCurrent = snap.phase === "question" ? snap.index : -1;
  let status = "";
  if (!rival.connected) status = s.mpGoneShort;
  else if (snap.phase === "question") status = rival.answers[snap.index] ? s.mpAnswered(rival.name) : s.mpThinking(rival.name);

  const mine = mpScore(me);
  const theirs = mpScore(rival, hideCurrent);
  const side = (cls, name, points, leading, note, streak) =>
    el("div", { class: `mp-side ${cls}${leading ? " lead" : ""}` }, [
      el("span", { class: "mp-name", text: name }),
      el("span", { class: `mp-streak ${streak < 0 ? "cold" : ""}`, text: mpStreakText(streak) }),
      el("strong", { class: "mp-points", text: String(points) }),
      el("span", { class: "mp-status", text: note }),
    ]);

  // Centro: cuánto vale la bandera ahora mismo. Al responder se congela en lo que gané.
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

  return el("div", { class: `mp-bar${live ? "" : " frozen"}`, id: "mp-bar" }, [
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
}

// Lo que se ve en vez del botón "Siguiente": esperar al rival o ver qué respondió.
function renderMpWait() {
  const s = t();
  const snap = mp.snap;
  const rival = mpRival();
  const a = rival.answers[snap.index];
  let text;
  if (snap.phase === "question" || !a) text = s.mpWaiting(rival.name);
  else if (a.correct) text = s.mpRivalRight(rival.name);
  else text = a.timeout ? s.mpRivalTimeout(rival.name) : s.mpRivalWrong(rival.name);
  return el("p", { class: "mp-wait", role: "status", text });
}

function renderMpResults() {
  const s = t();
  const snap = mp.snap;
  const me = snap.players[mp.slot];
  const rival = mpRival();
  const mine = mpScore(me);
  const theirs = mpScore(rival);
  const outcome = mpOutcome();
  const mark = (a) => el("span", { class: `mark ${a.correct ? "ok" : "ko"}`, text: a.correct ? `+${a.points}` : "✗" });

  return el("section", { class: "results" }, [
    el("div", { class: `stamp ${outcome === "lose" ? "fail" : "pass"}` }, [
      el("span", { class: "stamp-top", text: s.levels[snap.level].name }),
      el("h2", { class: "score outcome", text: s[outcome] }),
      el("span", { class: "stamp-bottom", text: `${mine} – ${theirs}` }),
    ]),
    el("p", { class: `outcome-line ${outcome}`, text: `${MP_OUTCOME[outcome].text} ${MP_OUTCOME[outcome].emoji}` }),
    el("p", { class: "result-msg", text: `${s.you} ${s.points(mine)} · ${rival.name} ${s.points(theirs)}` }),
    el("p", { class: "result-meta" }, [
      el("span", { text: `${s.you}: ${s.hintsUsed(mpHints(me))}` }),
      el("span", { text: `${rival.name}: ${s.hintsUsed(mpHints(rival))}` }),
    ]),
    el("p", { class: "streaks" }, [
      el("span", { text: `${s.you}: ${mpStreakText(me.streak) || s.streakNone}` }),
      el("span", { text: `${rival.name}: ${mpStreakText(rival.streak) || s.streakNone}` }),
    ]),
    el("p", { class: "duel-note", text: s.mpValueHelp }),
    el("h3", { text: s.review }),
    el("ul", { class: "review versus" }, [
      el("li", { class: "versus-head", "aria-hidden": "true" }, [
        el("span", { class: "grow" }),
        el("span", { class: "who", text: s.you }),
        el("span", { class: "who", text: rival.name }),
      ]),
      ...state.round.map((r, i) =>
        el("li", {}, [
          picture(r.country, "thumb"),
          el("div", {}, [el("strong", { text: nameOf(r.country) }), clueLine(r.country)]),
          el("span", { class: "who" }, [mark(me.answers[i])]),
          el("span", { class: "who" }, [mark(rival.answers[i])]),
        ])
      ),
    ]),
    !rival.connected && el("p", { class: "feedback ko", text: s.mpGone(rival.name) }),
    el("div", { class: "actions" }, [
      el("button", {
        class: "btn primary",
        type: "button",
        id: "again-btn",
        text: s.rematch,
        disabled: !rival.connected,
        onclick: () => mpApi(`/api/rooms/${mp.room}/rematch`, { player: mp.token }),
      }),
      el("button", { class: "btn", type: "button", text: s.quit, onclick: mpLeave }),
    ]),
  ]);
}
