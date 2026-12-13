export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

export function button(label, className = "button", attrs = "") {
  return `<button class="${className}" ${attrs}>${label}</button>`;
}

export function gameCard(game, store) {
  const favorite = store.favorites.includes(game.id);
  return `<article class="game-card">
    <a class="game-art art-${game.color}" href="#/game/${game.id}" aria-label="Play ${escapeHTML(game.title)}">
      <span class="art-label">${escapeHTML(game.rating)}</span><span class="art-symbol" aria-hidden="true">${game.art}</span>
    </a>
    <div class="game-card-copy">
      <div class="card-title-row"><a href="#/game/${game.id}" class="card-title">${escapeHTML(game.title)}</a>
        <button class="favorite-toggle ${favorite ? "is-favorite" : ""}" data-favorite="${game.id}" aria-label="${favorite ? "Remove from" : "Add to"} favorites">${favorite ? "★" : "☆"}</button>
      </div>
      <p>${escapeHTML(game.description)}</p><span class="category-tag">${escapeHTML(game.category)}</span>
    </div>
  </article>`;
}

export function sectionHeading(title, note = "") {
  return `<div class="section-heading"><h2>${title}</h2>${note ? `<span>${note}</span>` : ""}</div>`;
}
