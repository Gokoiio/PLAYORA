import { games, findGame } from "./games.js";
import { readStore, writeStore, addAchievement } from "./storage.js";
import { gameCard, sectionHeading, escapeHTML } from "./ui.js";

const app = document.querySelector("#app");
let store = readStore();
let activeGame = null;
let activeSession = null;
let gameCleanup = null;
let muted = localStorage.getItem("playora.muted") !== "false";
let audio;

const save = () => writeStore(store);
const gameRecord = id => store.scores[id] || { best: 0, played: 0, wins: 0 };

function header() {
  return `<header class="site-header"><a class="brand" href="#/" aria-label="Playora home"><span class="brand-mark">P</span><span>playora<span class="brand-dot">.</span></span></a>
    <nav class="main-nav" aria-label="Main navigation"><a href="#/">Discover</a><a href="#/stats">Your stats</a></nav>
    <a href="#/stats" class="header-progress"><span class="status-dot"></span><span>${store.gamesPlayed} plays</span></a></header>`;
}

function renderHome() {
  gameCleanup?.();
  gameCleanup = null;
  activeGame = null;
  activeSession = null;
  const featured = games[3];
  const recent = store.recent.map(findGame).filter(Boolean).slice(0, 4);
  const favorites = store.favorites.map(findGame).filter(Boolean);
  const query = new URLSearchParams(location.hash.split("?")[1] || "").get("q") || "";
  const matching = games.filter(game => `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query.toLowerCase()));
  app.innerHTML = `${header()}<main class="home-shell">
    <section class="hero">
      <div class="hero-copy"><span class="eyebrow"><span class="status-dot"></span> THE ARCADE, ALWAYS OPEN</span>
        <h1>Play something<br><span>good.</span></h1>
        <p>Little games for the in-between moments. No downloads, no accounts — just press play.</p>
        <a class="button button-primary hero-cta" href="#/game/${featured.id}">Play today’s pick <span aria-hidden="true">↗</span></a>
        <div class="hero-meta"><span>${games.length} games</span><i></i><span>Free, forever</span><i></i><span>Made for every screen</span></div>
      </div>
      <a class="featured-art art-${featured.color}" href="#/game/${featured.id}" aria-label="Play ${featured.title}">
        <span class="feature-kicker">TODAY’S PICK <b>✦</b></span><span class="feature-ship">✦</span>
        <span class="feature-orbit orbit-one"></span><span class="feature-orbit orbit-two"></span>
        <span class="feature-icon">${featured.art}</span><span class="feature-name">STARFALL<span>DEFEND THE NIGHT</span></span>
        <span class="feature-play">PLAY NOW <b>↗</b></span>
      </a>
    </section>
    <section class="search-section"><label class="search-box"><span aria-hidden="true">⌕</span><input id="game-search" type="search" value="${escapeHTML(query)}" placeholder="Find your next favorite…" autocomplete="off"><kbd>/</kbd></label><div class="category-filter" role="group" aria-label="Filter games">${["All", "Arcade", "Puzzle", "Reflex", "Strategy"].map(category => `<button class="filter-chip ${category === "All" ? "selected" : ""}" data-category="${category}">${category}</button>`).join("")}</div></section>
    <div id="game-results">${homeSections(matching, recent, favorites)}</div>
    <footer class="site-footer"><span>PLAYORA <b>·</b> YOUR LITTLE CORNER OF THE ARCADE</span><span>Made to play anywhere.</span></footer>
  </main>`;
  let selectedCategory = "All";
  const search = document.querySelector("#game-search");
  const resultArea = document.querySelector("#game-results");
  const refreshResults = () => {
    const q = search.value.trim().toLowerCase();
    const result = games.filter(game => (selectedCategory === "All" || game.category === selectedCategory) && `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(q));
    resultArea.innerHTML = homeSections(result, recent, favorites, !!q || selectedCategory !== "All");
    bindFavorites();
  };
  search.addEventListener("input", refreshResults);
  document.querySelectorAll(".filter-chip").forEach(chip => chip.addEventListener("click", () => {
    document.querySelector(".filter-chip.selected")?.classList.remove("selected");
    chip.classList.add("selected");
    selectedCategory = chip.dataset.category;
    refreshResults();
  }));
  bindFavorites();
}

function homeSections(matching, recent, favorites, searching = false) {
  if (searching) return matching.length ? `<section class="game-section">${sectionHeading("Games", `${matching.length} found`)}<div class="game-grid">${matching.map(game => gameCard(game, store)).join("")}</div></section>` : `<div class="empty-state"><span>⌕</span><h2>No games found</h2><p>Try a different title or category.</p></div>`;
  const popular = [games[0], games[4], games[8], games[12], games[1], games[10]];
  return `${recent.length ? `<section class="game-section">${sectionHeading("Pick up where you left off", "RECENTLY PLAYED")}<div class="game-grid">${recent.map(game => gameCard(game, store)).join("")}</div></section>` : ""}
    ${favorites.length ? `<section class="game-section">${sectionHeading("Your favorites", "SAVED FOR LATER")}<div class="game-grid">${favorites.map(game => gameCard(game, store)).join("")}</div></section>` : ""}
    <section class="game-section">${sectionHeading("The good stuff", "POPULAR RIGHT NOW")}<div class="game-grid">${popular.map(game => gameCard(game, store)).join("")}</div></section>
    <section class="game-section">${sectionHeading("Fresh from the arcade", "RECENTLY ADDED")}<div class="game-grid">${games.slice(-4).map(game => gameCard(game, store)).join("")}</div></section>
    ${["Arcade", "Puzzle", "Reflex", "Strategy"].map(category => {
      const list = matching.filter(game => game.category === category);
      return list.length ? `<section class="game-section category-section" id="category-${category.toLowerCase()}">${sectionHeading(category, `${list.length} GAMES`)}<div class="game-grid">${list.map(game => gameCard(game, store)).join("")}</div></section>` : "";
    }).join("")}`;
}

function bindFavorites() {
  document.querySelectorAll("[data-favorite]").forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    const id = button.dataset.favorite;
    store.favorites = store.favorites.includes(id) ? store.favorites.filter(item => item !== id) : [...store.favorites, id];
    save();
    renderHome();
  }));
}

function renderStats() {
  gameCleanup?.();
  gameCleanup = null;
  activeGame = null;
  const playedGames = games.filter(game => gameRecord(game.id).played);
  const minutes = Math.floor(store.playSeconds / 60);
  const achievements = [
    ["first-play", "First steps", "Play your first game."],
    ["five-games", "Game hopper", "Try five different games."],
    ["ten-plays", "One more round", "Play ten rounds."],
    ["first-win", "A nice little win", "Win your first game."]
  ];
  app.innerHTML = `${header()}<main class="stats-shell"><a class="back-link" href="#/">← BACK TO DISCOVER</a><div class="stats-title"><span class="eyebrow">YOUR ARCADE, YOUR STORY</span><h1>Player stats<span>.</span></h1><p>A little record of all the fun you’ve had here.</p></div>
    <div class="stat-cards"><article><span>GAMES PLAYED</span><strong>${store.gamesPlayed}</strong><small>and counting</small></article><article><span>TIME PLAYED</span><strong>${minutes}<em> min</em></strong><small>right here in Playora</small></article><article><span>GAMES TRIED</span><strong>${playedGames.length}<em> / ${games.length}</em></strong><small>explore them all</small></article><article><span>WINS</span><strong>${store.wins}</strong><small>you’ve got this</small></article></div>
    <section class="stats-section">${sectionHeading("Your best scores", "PERSONAL RECORDS")}${playedGames.length ? `<div class="score-list">${playedGames.sort((a,b) => gameRecord(b.id).best - gameRecord(a.id).best).map(game => `<a class="score-row" href="#/game/${game.id}"><span class="score-icon">${game.art}</span><span class="score-name">${escapeHTML(game.title)}<small>${gameRecord(game.id).played} plays</small></span><strong>${gameRecord(game.id).best}</strong><span class="score-arrow">↗</span></a>`).join("")}</div>` : `<div class="empty-state"><span>✦</span><h2>Your story starts here</h2><p>Play a game and your personal bests will show up here.</p><a class="button button-primary" href="#/">Find a game</a></div>`}</section>
    <section class="stats-section">${sectionHeading("Little milestones", "ACHIEVEMENTS")}<div class="achievement-grid">${achievements.map(([id,title,copy]) => `<article class="achievement ${store.achievements.includes(id) ? "unlocked" : ""}"><span>${store.achievements.includes(id) ? "✦" : "◇"}</span><div><strong>${title}</strong><p>${copy}</p></div><b>${store.achievements.includes(id) ? "UNLOCKED" : "LOCKED"}</b></article>`).join("")}</div></section>
  </main>`;
}

function renderGame(id) {
  gameCleanup?.();
  gameCleanup = null;
  const game = findGame(id);
  if (!game) { location.hash = "#/"; return; }
  activeGame = game;
  activeSession = { startedAt: 0, score: 0, ended: false, disposed: false, muted };
  const record = gameRecord(id);
  app.innerHTML = `${header()}<main class="play-shell"><div class="play-topline"><a class="back-link" href="#/">← ALL GAMES</a><span class="play-category">${game.category.toUpperCase()} <i>·</i> ${game.rating.toUpperCase()}</span></div>
    <div class="play-heading"><div><span class="eyebrow">NOW PLAYING</span><h1>${escapeHTML(game.title)}</h1><p>${escapeHTML(game.description)}</p></div><div class="play-best"><span>PERSONAL BEST</span><strong id="best-score">${record.best}</strong></div></div>
    <section class="game-frame"><div class="game-toolbar"><div class="game-live"><span class="status-dot"></span><span id="game-status">READY WHEN YOU ARE</span></div><div class="toolbar-actions"><button class="icon-button" id="mute-toggle" aria-label="Toggle sound">${muted ? "♫̸" : "♫"}</button><button class="icon-button" id="restart-button" aria-label="Restart game">↻</button></div></div><div id="game-mount" class="game-mount"></div><div class="game-frame-footer"><span>TOUCH FRIENDLY <i>·</i> MADE FOR THE MOMENT</span><span>BEST <b id="footer-best">${record.best}</b></span></div></section>
    <div class="play-hint"><span>↖</span> Turn your device any way you like. Your game will fit.</div>
  </main>`;

  const mount = document.querySelector("#game-mount");
  const api = {
    setScore(score) {
      if (!Number.isFinite(score)) return;
      activeSession.score = Math.max(0, Math.floor(score));
      const status = document.querySelector("#game-status");
      if (status) status.textContent = `SCORE ${activeSession.score}`;
    },
    begin() {
      if (activeSession?.startedAt) return;
      activeSession.startedAt = Date.now();
      activeSession.score = 0;
      store.gamesPlayed += 1;
      const rec = store.scores[id] || { best: 0, played: 0, wins: 0 };
      rec.played += 1;
      store.scores[id] = rec;
      store.recent = [id, ...store.recent.filter(item => item !== id)].slice(0, 8);
      if (store.gamesPlayed >= 10) addAchievement(store, "ten-plays");
      if (Object.values(store.scores).filter(item => item.played > 0).length >= 5) addAchievement(store, "five-games");
      if (store.gamesPlayed === 1) addAchievement(store, "first-play");
      save();
      const status = document.querySelector("#game-status");
      if (status) status.textContent = "IN THE GAME";
    },
    finish({ score = activeSession?.score || 0, won = false } = {}) {
      if (!activeSession || activeSession.ended) return;
      if (!activeSession.startedAt) api.begin();
      activeSession.ended = true;
      const rec = store.scores[id] || { best: 0, played: 0, wins: 0 };
      rec.best = Math.max(rec.best, Math.floor(score));
      if (won) { rec.wins += 1; store.wins += 1; addAchievement(store, "first-win"); }
      store.scores[id] = rec;
      store.playSeconds += Math.max(1, Math.round((Date.now() - activeSession.startedAt) / 1000));
      save();
      document.querySelector("#best-score").textContent = rec.best;
      document.querySelector("#footer-best").textContent = rec.best;
      document.querySelector("#game-status").textContent = won ? "NICE WORK — VICTORY" : "ROUND COMPLETE";
      const outcome = document.createElement("div");
      outcome.className = "outcome-banner";
      outcome.innerHTML = `<span>${won ? "✦" : "↗"}</span><div><strong>${won ? "Nicely played." : "That’s a round."}</strong><small>Score ${Math.floor(score)} · best ${rec.best}</small></div><button class="button button-small" id="play-again">Play again</button>`;
      mount.append(outcome);
      document.querySelector("#play-again").addEventListener("click", () => launch());
    },
    sound(frequency = 440, duration = 0.06, type = "sine") {
      if (muted) return;
      try {
        audio ||= new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.045, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(); oscillator.stop(audio.currentTime + duration);
      } catch (error) { console.warn("Playora audio is unavailable.", error); }
    },
    get muted() { return muted; },
    get hidden() { return document.hidden || !activeSession || activeSession.disposed; }
  };

  function launch() {
    if (activeSession?.disposed) return;
    mount.innerHTML = "";
    activeSession.startedAt = 0;
    activeSession.score = 0;
    activeSession.ended = false;
    gameCleanup?.();
    gameCleanup = game.module(mount, api) || null;
  }
  document.querySelector("#restart-button").addEventListener("click", launch);
  document.querySelector("#mute-toggle").addEventListener("click", event => {
    muted = !muted;
    localStorage.setItem("playora.muted", String(muted));
    event.currentTarget.textContent = muted ? "♫̸" : "♫";
    event.currentTarget.setAttribute("aria-label", muted ? "Turn sound on" : "Mute sound");
  });
  gameCleanup = game.module(mount, api) || null;
}

function route() {
  const [path] = location.hash.slice(1).split("?");
  if (path.startsWith("/game/")) renderGame(path.slice(6));
  else if (path === "/stats") renderStats();
  else renderHome();
}

window.addEventListener("hashchange", route);
window.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    document.querySelector("#game-search")?.focus();
  }
});
window.addEventListener("pagehide", () => {
  if (activeSession) activeSession.disposed = true;
});
route();
