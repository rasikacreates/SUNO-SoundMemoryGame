/* ==========================================================================
   SUNO — auditory memory game
   ========================================================================== */

/* --------------------------------------------------------------------------
   AUDIO LIBRARY — the one place to edit when replacing recordings.
   `file` is the filename inside the audio/ folder (unchanged originals).
   `name` and `region` are taken from each filename; `info` is the two-line intro.
   -------------------------------------------------------------------------- */
const AUDIO_LIBRARY = [
  { file: "_Morin_Khuur_-_Mongolia.mp3", img: "morin-khuur.jpg", name: "Morin Khuur", region: "Mongolia",
    info: "A traditional Mongolian bowed string instrument with two strings and a distinctive horse-head carving. It plays an important role in Mongolian folk music and storytelling." },
  { file: "angklung_-_indonesia.mp3", img: "angklung.jpg", name: "Angklung", region: "Indonesia",
    info: "A traditional Indonesian instrument made from bamboo tubes that produce sound when shaken. It is commonly played together in groups, with each instrument producing particular notes." },
  { file: "darbuka-Turkey.mp3", img: "darbuka.jpg", name: "Darbuka", region: "Turkey",
    info: "A goblet-shaped hand drum played with the fingers and palm for deep and sharp tones. It drives Turkish folk and dance music and anchors rhythms across the Middle East and North Africa." },
  { file: "Castanet_-_spain.mp3", img: "castanets.jpg", name: "Castanets", region: "Spain",
    info: "Two small shells, traditionally wooden, clicked together in the hand to make a crisp rhythmic clack. They are closely tied to Spanish flamenco and regional dances such as the jota." },
  { file: "brazil-berimbau.mp3", img: "berimbau.jpg", name: "Berimbau", region: "Brazil",
    info: "A single-string musical bow with a gourd resonator, struck with a thin stick while a coin or stone changes the pitch. It sets the rhythm and pace of capoeira, the Afro-Brazilian martial art and dance." },
  { file: "scotland_-_bagpipe.mp3", img: "bagpipe.jpg", name: "Bagpipe", region: "Scotland",
    info: "A reed instrument where the player squeezes an air-filled bag to sound a melody pipe and steady drones. The Great Highland Bagpipe is a national symbol, heard at ceremonies, gatherings and parades." },
  { file: "Andes___Siku_panpipes.mp3", img: "siku.jpg", name: "Siku", region: "The Andes",
    info: "A panpipe made of two rows of bamboo tubes, traditionally shared by two players who alternate notes to complete one melody. It is an ancient instrument of Andean communities, played at festivals and ceremonies." },
  { file: "tibet-bowl_rubbing-rim.mp3", img: "singing-bowl.jpg", name: "Singing Bowl", region: "Tibet",
    info: "A metal bowl that sings with a long, resonant tone when a mallet is rubbed around its rim. It is associated with Tibetan Buddhist practice and Himalayan meditation traditions." },
  { file: "Zimbabwe___Mbira.mp3", img: "mbira.jpg", name: "Mbira", region: "Zimbabwe",
    info: "A thumb piano with metal keys mounted on a wooden board, plucked with the thumbs and often held inside a gourd to amplify it. Among the Shona people it is central to ceremonies that call on ancestral spirits." },
  { file: "West_Affrica_Talking_drum.mp3", img: "talking-drum.jpg", name: "Talking Drum", region: "West Africa",
    info: "An hourglass-shaped drum whose cords are squeezed under the arm to bend its pitch, imitating the tones of speech. Drummers and griots use it to send messages, tell stories and accompany ceremonies." },
  { file: "Sakura_on_koto-Japanese.mp3", img: "koto.jpg", name: "Koto", region: "Japan",
    info: "A long Japanese zither with thirteen strings, each raised on a movable bridge and plucked with finger picks. It has been played at court and in chamber music for centuries, here performing the folk melody “Sakura”." },
  { file: "cowbell-switzerland.mp3", img: "cowbell.jpg", name: "Cowbell", region: "Switzerland",
    info: "A metal bell hung from a strap around a cow’s neck so herders can locate grazing animals in the mountains. In the Swiss Alps, large decorated bells are worn in the festive procession that brings herds down from summer pastures." },
  { file: "Pipa_-_China.mp3", img: "pipa.jpg", name: "Pipa", region: "China",
    info: "An ancient pear-shaped lute with four strings, held upright and plucked with the fingers. It is a leading solo instrument in Chinese music, known for fast tremolo and vivid storytelling pieces." },
  { file: "Australia___Didgeridoo.mp3", img: "didgeridoo.jpg", name: "Didgeridoo", region: "Australia",
    info: "A long wooden wind instrument, often a eucalyptus branch hollowed by termites, played with vibrating lips and circular breathing to produce a continuous drone. It comes from Aboriginal peoples of northern Australia and accompanies ceremony, song and dance." },
  { file: "India_Tabla.mp3", img: "tabla.jpg", name: "Tabla", region: "India",
    info: "A pair of hand drums, the small tabla and the larger bass bayan, played with fingers and palms in intricate rhythmic cycles. It is the main percussion instrument of Hindustani classical music and supports song, instrument and dance." },
];

/* Hosted single-file build injects embedded audio here; local build uses audio/ folder. */
const AUDIO_DIR = "audio/";
const EMBEDDED = (typeof window !== "undefined" && window.SUNO_EMBEDDED) || null;
const audioSrc = (file) => (EMBEDDED && EMBEDDED[file]) || AUDIO_DIR + encodeURIComponent(file);

const IMAGES = (typeof window !== "undefined" && window.SUNO_IMAGES) || null;
const imageSrc = (img) => (IMAGES && IMAGES[img]) || "images/" + img;

const MISMATCH_DELAY = 1200;

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  window.scrollTo(0, 0);
}

/* --------------------------------------------------------------------------
   Audio: preload + single-voice playback manager
   -------------------------------------------------------------------------- */
const audios = [];           // index = sound id
let current = null;          // currently playing Audio
let currentDone = null;      // resolver for the current playback

function preloadAll(onProgress) {
  let loaded = 0;
  const failed = [];
  return Promise.all(AUDIO_LIBRARY.map((item, id) => new Promise((resolve) => {
    const a = new Audio();
    a.preload = "auto";
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (ok) { loaded++; onProgress(loaded); } else failed.push(item.file);
      resolve();
    };
    const timer = setTimeout(() => finish(a.readyState >= 2), 15000);
    a.addEventListener("canplaythrough", () => finish(true), { once: true });
    a.addEventListener("loadeddata", () => { if (a.readyState >= 3) finish(true); }, { once: true });
    a.addEventListener("error", () => finish(false), { once: true });
    a.src = audioSrc(item.file);
    audios[id] = a;
    a.load();
  }))).then(() => failed);
}

function stopAudio() {
  if (current) {
    current.onended = null;
    current.pause();
    try { current.currentTime = 0; } catch (e) { /* ignore */ }
  }
  const done = currentDone;
  current = null;
  currentDone = null;
  if (done) done("stopped");
}

function playAudio(id) {
  stopAudio();
  return new Promise((resolve) => {
    const a = audios[id];
    current = a;
    currentDone = resolve;
    const end = (result) => {
      if (current !== a) return;
      current = null; currentDone = null;
      a.onended = null;
      resolve(result);
    };
    try { a.currentTime = 0; } catch (e) { /* ignore */ }
    a.onended = () => end("ended");
    const p = a.play();
    if (p && p.catch) p.catch(() => end("error"));
  });
}

/* --------------------------------------------------------------------------
   Game state
   -------------------------------------------------------------------------- */
const state = {
  names: ["Player 1", "Player 2"],
  scores: [0, 0],
  turn: 0,
  deck: [],          // [{ soundId, el, up, matched }]
  first: null,       // index of first flipped card this turn
  locked: false,
  second: null,      // index of second card while its sound plays
  evaluating: false, // true while a pair is being judged
  discovered: [],    // sound ids in discovery order
};

function setMessage(text) { $("message").textContent = text || "\u00a0"; }

function setLocked(v) {
  state.locked = v;
  $("board").classList.toggle("locked", v);
  document.querySelectorAll(".replay").forEach((b) => { b.disabled = v; });
}

function renderScoreboard(bumpIndex) {
  for (let i = 0; i < 2; i++) {
    const el = $("pl-" + i);
    el.querySelector(".pname").textContent = state.names[i];
    const s = el.querySelector(".pscore");
    s.textContent = pad(state.scores[i]);
    el.classList.toggle("active", state.turn === i);
    if (bumpIndex === i) {
      s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump");
    }
  }
}

function buildBoard() {
  const board = $("board");
  board.innerHTML = "";
  const ids = [];
  AUDIO_LIBRARY.forEach((_, id) => ids.push(id, id));
  state.deck = shuffle(ids).map((soundId, i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "card";
    el.setAttribute("aria-label", "Card " + (i + 1));
    el.innerHTML = '<span class="card-inner"><span class="face front"></span><span class="face rear"></span></span>';
    el.addEventListener("click", () => onCard(i));
    board.appendChild(el);
    return { soundId, el, up: false, matched: false };
  });
}

function startRound() {
  stopAudio();
  state.scores = [0, 0];
  state.turn = 0;
  state.first = null;
  state.second = null;
  state.evaluating = false;
  state.discovered = [];
  buildBoard();
  setLocked(false);
  renderScoreboard();
  $("info").hidden = true;
  $("info").innerHTML = "";
  $("collection-wrap").hidden = true;
  $("collection").innerHTML = "";
  setMessage(state.names[0] + "’s turn.");
  showScreen("screen-game");
}

function flipDown(card) { card.up = false; card.el.classList.remove("up"); }

function showMatchPopup(name) {
  let pop = $("match-popup");
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "match-popup";
    pop.setAttribute("role", "status");
    document.body.appendChild(pop);
  }
  pop.innerHTML = '<div class="match-box"><div class="match-title">It’s a match!</div><div class="match-sub"></div></div>';
  pop.querySelector(".match-sub").textContent = name;
  pop.classList.remove("show"); void pop.offsetWidth; pop.classList.add("show");
}

function endEvaluation() {
  state.second = null;
  state.evaluating = false;
  setLocked(false);
}

async function onCard(i) {
  const card = state.deck[i];
  if (card.matched || state.evaluating) return;

  // Tap a face-up card again: stop its sound and flip it back down.
  if (card.up) {
    if (state.second !== null) return; // second card is final
    stopAudio();
    flipDown(card);
    if (state.first === i) state.first = null;
    setMessage(state.first === null ? state.names[state.turn] + "’s turn." : "Pick a second card.");
    return;
  }
  if (state.second !== null) return;

  stopAudio(); // ends any replay in progress
  card.up = true;
  card.el.classList.add("up");

  if (state.first === null) {
    state.first = i;
    setMessage("Pick a second card.");
    const r = await playAudio(card.soundId);
    if (r === "error") setMessage("This sound could not play.");
    return;
  }

  state.second = i;
  setMessage(""); // hide "Pick a second card." once the second card is chosen
  setLocked(true);
  const result = await playAudio(card.soundId);
  if (state.second !== i) return; // cancelled by tapping the card again
  state.evaluating = true;
  if (result === "error") setMessage("This sound could not play.");

  const a = state.deck[state.first];
  const b = card;
  state.first = null;

  if (a.soundId === b.soundId) {
    a.matched = b.matched = true;
    [a, b].forEach((c) => {
      c.el.classList.add("matched");
      c.el.classList.remove("pop"); void c.el.offsetWidth; c.el.classList.add("pop");
    });
    state.scores[state.turn]++;
    state.discovered.push(a.soundId);
    renderScoreboard(state.turn);
    setMessage("Match found!");
    const item = AUDIO_LIBRARY[a.soundId];
    showMatchPopup(item.name + " · " + item.region);
    showInfo(a.soundId);
    renderCollection($("collection"), state.discovered, false);
    $("collection-wrap").hidden = false;
    $("collection-count").textContent = state.discovered.length + " of " + AUDIO_LIBRARY.length;

    if (state.discovered.length === AUDIO_LIBRARY.length) {
      await sleep(2000);
      endEvaluation();
      finishGame();
      return;
    }
    await sleep(900);
    setMessage(state.names[state.turn] + "’s turn again.");
    endEvaluation();
  } else {
    setMessage("Not a match.");
    await sleep(MISMATCH_DELAY);
    flipDown(a); flipDown(b);
    state.turn = 1 - state.turn;
    renderScoreboard();
    await sleep(300);
    setMessage(state.names[state.turn] + "’s turn.");
    endEvaluation();
  }
}

/* --------------------------------------------------------------------------
   Instrument info, collection
   -------------------------------------------------------------------------- */
function replayButton(id) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "replay";
  btn.textContent = "Replay";
  btn.disabled = state.locked;
  btn.addEventListener("click", () => {
    if (state.locked) return;
    document.querySelectorAll(".replay.playing").forEach((b) => b.classList.remove("playing"));
    btn.classList.add("playing");
    playAudio(id).then(() => btn.classList.remove("playing"));
  });
  return btn;
}

function showInfo(id) {
  const item = AUDIO_LIBRARY[id];
  const box = $("info");
  box.hidden = false;
  box.innerHTML = "";
  const row = document.createElement("div");
  row.className = "row";
  const left = document.createElement("div");
  const h = document.createElement("h3"); h.textContent = item.name;
  const r = document.createElement("div"); r.className = "region"; r.textContent = item.region;
  left.append(h, r);
  const who = document.createElement("div");
  who.className = "who";
  const pic = document.createElement("img");
  pic.className = "info-img"; pic.src = imageSrc(item.img); pic.alt = item.name;
  who.append(pic, left);
  row.append(who, replayButton(id));
  const p = document.createElement("p"); p.textContent = item.info;
  box.append(row, p);
  box.classList.remove("show"); void box.offsetWidth; box.classList.add("show");
}

function renderCollection(container, ids, withInfo) {
  container.innerHTML = "";
  ids.forEach((id) => {
    const item = AUDIO_LIBRARY[id];
    const entry = document.createElement("div");
    entry.className = "entry";
    const text = document.createElement("div");
    text.className = "text";
    const b = document.createElement("b"); b.textContent = item.name;
    const r = document.createElement("div"); r.className = "region"; r.textContent = item.region;
    text.append(b, r);
    if (withInfo) {
      const p = document.createElement("p"); p.textContent = item.info; text.append(p);
    }
    entry.append(text, replayButton(id));
    container.appendChild(entry);
  });
}

/* --------------------------------------------------------------------------
   Completion
   -------------------------------------------------------------------------- */
function finishGame() {
  stopAudio();
  $("fn0").textContent = state.names[0]; $("fs0").textContent = pad(state.scores[0]);
  $("fn1").textContent = state.names[1]; $("fs1").textContent = pad(state.scores[1]);
  const [s0, s1] = state.scores;
  $("winner").textContent = s0 === s1 ? "It’s a draw." : state.names[s0 > s1 ? 0 : 1] + " wins.";
  renderCollection($("collection-end"), state.discovered, true);
  setLocked(false);
  showScreen("screen-end");
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
function boot() {
  const startBtn = $("btn-start");
  const status = $("load-status");
  let ready = false;

  preloadAll((n) => { status.textContent = "Loading sounds… " + n + " of " + AUDIO_LIBRARY.length; })
    .then((failed) => {
      if (failed.length) {
        status.textContent = "Could not load: " + failed.join(", ") + ". Check the audio folder and reload.";
        return;
      }
      ready = true;
      status.textContent = "All sounds ready.";
      startBtn.disabled = false;
    });

  startBtn.addEventListener("click", () => {
    if (!ready) return;
    state.names = [
      $("name1").value.trim() || "Player 1",
      $("name2").value.trim() || "Player 2",
    ];
    startRound();
  });
  $("btn-again").addEventListener("click", startRound);
  [$("name1"), $("name2")].forEach((inp) =>
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && ready) startBtn.click(); }));
}

boot();
