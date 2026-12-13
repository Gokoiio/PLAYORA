import { startScreen, make, touchButton } from "./shared.js";

const COLS = 10;
const ROWS = 7;
const CELL = 60;
const WIDTH = COLS * CELL;
const HEIGHT = ROWS * CELL;
const MAX_WAVE = 8;
const PATH = [
  [0, 3], [1, 3], [2, 3], [2, 2], [2, 1], [3, 1], [4, 1],
  [4, 2], [4, 3], [4, 4], [5, 4], [6, 4], [6, 3], [6, 2],
  [7, 2], [8, 2], [8, 3], [8, 4], [9, 4]
].map(([x, y]) => ({ x: (x + 0.5) * CELL, y: (y + 0.5) * CELL }));
const TOWER_TYPES = {
  scout: { name: "Scout", cost: 60, damage: 1, range: 2.5, rate: 0.75, color: "#91e2ba", shotColor: "#c5ffdc" },
  rapid: { name: "Rapid", cost: 90, damage: 1, range: 2.3, rate: 0.3, color: "#8db9ff", shotColor: "#c9e3ff" },
  cannon: { name: "Cannon", cost: 110, damage: 4, range: 2.7, rate: 1.35, color: "#ff9a67", shotColor: "#ffd0a1" }
};

export default function towerDefense(mount, api) {
  let stop = null;
  startScreen(mount, api, {
    title: "Keep the Crossing",
    description: "Build a defense along the winding road. Choose a tower, tap an empty tile to place it, and stop eight waves before they reach the exit.",
    mark: "⬡",
    note: "SCOUT 60 · RAPID 90 · CANNON 110 · TAP TOWERS TO UPGRADE",
    onStart: () => {
      const wrap = make("div", "play-area tower-game");
      const stats = make("div", "tower-stats");
      const canvas = make("canvas", "canvas-game tower-canvas");
      const controls = make("div", "tower-controls");
      const status = make("div", "game-status tower-status");
      const readout = make("div", "tower-readout");
      const towerButtons = Object.entries(TOWER_TYPES).map(([id, tower]) => {
        const button = touchButton(`${tower.name} · ${tower.cost} ◈`, () => selectTower(id), "tower-choice");
        button.dataset.tower = id;
        controls.append(button);
        return button;
      });
      const upgradeButton = touchButton("Upgrade selected", upgradeTower, "tower-action");
      const waveButton = touchButton("Start wave 1", startWave, "tower-action tower-wave");
      controls.append(upgradeButton, waveButton);
      wrap.append(stats, canvas, controls, status, readout);
      mount.append(wrap);

      const ctx = canvas.getContext("2d");
      let gold = 160;
      let lives = 15;
      let wave = 0;
      let score = 0;
      let selectedType = "scout";
      let selectedTower = null;
      let towers = [];
      let enemies = [];
      let projectiles = [];
      let spawnRemaining = 0;
      let spawnTimer = 0;
      let waveActive = false;
      let ended = false;
      let frame = 0;
      let lastTime = 0;
      let nextId = 0;

      function selectTower(type) {
        if (ended) return;
        selectedType = type;
        selectedTower = null;
        updateControls();
      }

      function startWave() {
        if (ended || waveActive || wave >= MAX_WAVE) return;
        wave += 1;
        spawnRemaining = 5 + wave * 2;
        spawnTimer = 0.25;
        waveActive = true;
        selectedTower = null;
        status.textContent = `Wave ${wave} is on the road.`;
        updateControls();
      }

      function upgradeTower() {
        if (!selectedTower || ended) return;
        const cost = 45 + selectedTower.level * 35;
        if (gold < cost) {
          status.textContent = `An upgrade needs ${cost} ◈.`;
          return;
        }
        gold -= cost;
        selectedTower.level += 1;
        selectedTower.damage += selectedTower.type === "cannon" ? 2 : 1;
        selectedTower.range += 0.22;
        selectedTower.rate = Math.max(0.18, selectedTower.rate * 0.88);
        api.sound(620, 0.06);
        status.textContent = `${TOWER_TYPES[selectedTower.type].name} upgraded to level ${selectedTower.level}.`;
        updateControls();
      }

      function updateControls() {
        stats.innerHTML = `<span>◈ ${gold} GOLD</span><span>♥ ${lives} LIVES</span><span>WAVE ${wave || 0} / ${MAX_WAVE}</span>`;
        towerButtons.forEach(button => button.classList.toggle("selected", button.dataset.tower === selectedType && !selectedTower));
        if (selectedTower) {
          const cost = 45 + selectedTower.level * 35;
          upgradeButton.disabled = gold < cost;
          upgradeButton.textContent = `Upgrade · ${cost} ◈`;
          readout.textContent = `${TOWER_TYPES[selectedTower.type].name} · level ${selectedTower.level} · ${selectedTower.damage} damage`;
        } else {
          upgradeButton.disabled = true;
          upgradeButton.textContent = "Select a tower to upgrade";
          readout.textContent = `Selected: ${TOWER_TYPES[selectedType].name} · tap an empty tile to build`;
        }
        waveButton.disabled = ended || waveActive || wave >= MAX_WAVE;
        waveButton.textContent = waveActive ? `Wave ${wave} in progress` : wave >= MAX_WAVE ? "All waves cleared" : `Start wave ${wave + 1}`;
      }

      function pathTile(x, y) {
        return PATH.some(point => Math.floor(point.x / CELL) === x && Math.floor(point.y / CELL) === y);
      }

      function placeOrSelect(event) {
        if (ended) return;
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((event.clientX - rect.left) / rect.width * COLS);
        const y = Math.floor((event.clientY - rect.top) / rect.height * ROWS);
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return;
        const existing = towers.find(tower => tower.x === x && tower.y === y);
        if (existing) {
          selectedTower = existing;
          selectedType = "";
          updateControls();
          return;
        }
        if (pathTile(x, y)) {
          selectedTower = null;
          status.textContent = "Keep the road clear for the incoming creeps.";
          updateControls();
          return;
        }
        const type = TOWER_TYPES[selectedType];
        if (!type) return;
        if (gold < type.cost) {
          status.textContent = `A ${type.name} tower costs ${type.cost} ◈.`;
          return;
        }
        gold -= type.cost;
        towers.push({
          x, y, type: selectedType, level: 1,
          damage: type.damage, range: type.range,
          rate: type.rate, cooldown: 0
        });
        selectedTower = towers[towers.length - 1];
        api.sound(390, 0.05);
        status.textContent = `${type.name} tower placed.`;
        updateControls();
      }

      function spawnEnemy() {
        const boss = wave % 4 === 0 && spawnRemaining === 1;
        enemies.push({
          id: nextId++,
          progress: 0,
          hp: (boss ? 10 : 2) + wave * (boss ? 4 : 1),
          maxHp: (boss ? 10 : 2) + wave * (boss ? 4 : 1),
          speed: boss ? 0.42 : 0.6 + Math.min(wave * 0.035, 0.25),
          reward: boss ? 22 : 8 + Math.floor(wave / 2),
          boss
        });
        spawnRemaining -= 1;
      }

      function enemyPosition(enemy) {
        const segment = Math.min(Math.floor(enemy.progress), PATH.length - 2);
        const amount = enemy.progress - segment;
        return {
          x: PATH[segment].x + (PATH[segment + 1].x - PATH[segment].x) * amount,
          y: PATH[segment].y + (PATH[segment + 1].y - PATH[segment].y) * amount
        };
      }

      function fireTowers(dt) {
        for (const tower of towers) {
          tower.cooldown -= dt;
          if (tower.cooldown > 0) continue;
          const center = { x: (tower.x + 0.5) * CELL, y: (tower.y + 0.5) * CELL };
          let target = null;
          let furthest = -1;
          for (const enemy of enemies) {
            const position = enemyPosition(enemy);
            if (Math.hypot(position.x - center.x, position.y - center.y) <= tower.range * CELL && enemy.progress > furthest) {
              target = enemy;
              furthest = enemy.progress;
            }
          }
          if (!target) continue;
          tower.cooldown = tower.rate;
          projectiles.push({ x: center.x, y: center.y, target: target.id, damage: tower.damage, color: TOWER_TYPES[tower.type].shotColor });
        }
      }

      function updateProjectiles(dt) {
        projectiles = projectiles.filter(projectile => {
          const target = enemies.find(enemy => enemy.id === projectile.target);
          if (!target) return false;
          const position = enemyPosition(target);
          const dx = position.x - projectile.x;
          const dy = position.y - projectile.y;
          const distance = Math.hypot(dx, dy);
          const travel = 480 * dt;
          if (distance <= travel + 7) {
            target.hp -= projectile.damage;
            api.sound(520, 0.025);
            return false;
          }
          projectile.x += dx / distance * travel;
          projectile.y += dy / distance * travel;
          return true;
        });
      }

      function settleEnemies(dt) {
        for (const enemy of enemies) enemy.progress += enemy.speed * dt;
        const stillAlive = [];
        for (const enemy of enemies) {
          if (enemy.hp <= 0) {
            gold += enemy.reward;
            score += enemy.reward * 2;
            api.setScore(score);
            continue;
          }
          if (enemy.progress >= PATH.length - 1) {
            lives -= enemy.boss ? 3 : 1;
            status.textContent = enemy.boss ? "A bruiser got through. Three lives lost." : "A creep made it through.";
            if (lives <= 0) {
              lives = 0;
              endGame(false);
            }
            continue;
          }
          stillAlive.push(enemy);
        }
        enemies = stillAlive;
      }

      function endGame(won) {
        if (ended) return;
        ended = true;
        waveActive = false;
        api.finish({ score, won });
        status.textContent = won ? "The crossing is safe. Every wave defeated!" : "The road is overrun. Rebuild and try again.";
        updateControls();
      }

      function draw() {
        ctx.fillStyle = "#10131a";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        for (let y = 0; y < ROWS; y += 1) {
          for (let x = 0; x < COLS; x += 1) {
            ctx.fillStyle = (x + y) % 2 ? "#18211f" : "#1a2420";
            ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
            ctx.strokeStyle = "#27342d";
            ctx.lineWidth = 1;
            ctx.strokeRect(x * CELL, y * CELL, CELL, CELL);
          }
        }
        for (const point of PATH) {
          ctx.fillStyle = "#383242";
          ctx.fillRect(point.x - CELL / 2 + 2, point.y - CELL / 2 + 2, CELL - 4, CELL - 4);
          ctx.strokeStyle = "#4a4052";
          ctx.strokeRect(point.x - CELL / 2 + 2, point.y - CELL / 2 + 2, CELL - 4, CELL - 4);
        }
        ctx.fillStyle = "#9e879f";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("IN", PATH[0].x, PATH[0].y + 4);
        ctx.fillStyle = "#ffad79";
        ctx.fillText("OUT", PATH[PATH.length - 1].x, PATH[PATH.length - 1].y + 4);
        if (selectedTower) {
          ctx.beginPath();
          ctx.arc((selectedTower.x + 0.5) * CELL, (selectedTower.y + 0.5) * CELL, selectedTower.range * CELL, 0, Math.PI * 2);
          ctx.fillStyle = "#b89aff16";
          ctx.fill();
          ctx.strokeStyle = "#b89aff60";
          ctx.stroke();
        }
        for (const tower of towers) {
          const type = TOWER_TYPES[tower.type];
          const x = (tower.x + 0.5) * CELL;
          const y = (tower.y + 0.5) * CELL;
          ctx.fillStyle = "#111019";
          ctx.beginPath();
          ctx.arc(x, y, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = type.color;
          ctx.beginPath();
          ctx.arc(x, y, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#17131d";
          ctx.font = "bold 12px monospace";
          ctx.fillText(tower.type === "scout" ? "S" : tower.type === "rapid" ? "R" : "C", x, y + 4);
          if (tower.level > 1) {
            ctx.fillStyle = "#fff2a1";
            ctx.font = "9px monospace";
            ctx.fillText(String(tower.level), x + 12, y - 10);
          }
        }
        for (const projectile of projectiles) {
          ctx.fillStyle = projectile.color;
          ctx.beginPath();
          ctx.arc(projectile.x, projectile.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const enemy of enemies) {
          const { x, y } = enemyPosition(enemy);
          ctx.fillStyle = enemy.boss ? "#ff8e69" : "#e987c5";
          ctx.beginPath();
          ctx.arc(x, y, enemy.boss ? 14 : 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#16121b";
          ctx.fillRect(x - 13, y - 20, 26, 4);
          ctx.fillStyle = "#a7e7c4";
          ctx.fillRect(x - 13, y - 20, 26 * Math.max(0, enemy.hp / enemy.maxHp), 4);
        }
      }

      function resize() {
        const scale = Math.min(1, (mount.clientWidth - 8) / WIDTH);
        canvas.style.width = `${WIDTH * scale}px`;
        canvas.style.height = `${HEIGHT * scale}px`;
        canvas.width = WIDTH * 2;
        canvas.height = HEIGHT * 2;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        draw();
      }

      function loop(time) {
        if (ended) return;
        frame = requestAnimationFrame(loop);
        if (api.hidden) return;
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;
        if (waveActive) {
          spawnTimer -= dt;
          if (spawnRemaining > 0 && spawnTimer <= 0) {
            spawnEnemy();
            spawnTimer = Math.max(0.35, 0.78 - wave * 0.035);
          }
          fireTowers(dt);
          updateProjectiles(dt);
          settleEnemies(dt);
          if (!ended && spawnRemaining === 0 && enemies.length === 0) {
            waveActive = false;
            gold += 20 + wave * 5;
            score += wave * 10;
            api.setScore(score);
            api.sound(660, 0.08);
            if (wave === MAX_WAVE) endGame(true);
            else status.textContent = `Wave clear! +${20 + wave * 5} gold. Build up, then launch the next wave.`;
            updateControls();
          }
        }
        draw();
      }

      canvas.addEventListener("pointerdown", placeOrSelect);
      const observer = new ResizeObserver(resize);
      observer.observe(mount);
      resize();
      updateControls();
      frame = requestAnimationFrame(loop);
      stop = () => {
        ended = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        canvas.removeEventListener("pointerdown", placeOrSelect);
      };
    }
  });
  return () => stop?.();
}
