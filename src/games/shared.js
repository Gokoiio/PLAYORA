export function startScreen(mount, api, { title, description, mark = "✦", note = "NO DOWNLOADS. JUST PLAY.", startLabel = "Start playing", onStart }) {
  mount.innerHTML = `<div class="game-start"><div class="game-start-mark" aria-hidden="true">${mark}</div><h2>${title}</h2><p>${description}</p><button class="button button-primary" type="button">${startLabel} <span aria-hidden="true">↗</span></button><span class="game-mini-note">${note}</span></div>`;
  mount.querySelector("button").addEventListener("click", () => {
    api.begin();
    mount.innerHTML = "";
    onStart();
  });
}

export function make(tag, className = "", text = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export function touchButton(label, callback, className = "") {
  const button = make("button", className, label);
  button.type = "button";
  button.addEventListener("click", callback);
  return button;
}

export function randomInt(max) {
  return Math.floor(Math.random() * max);
}
