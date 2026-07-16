// ============================================
// 玩法模組：踩地雷
// ============================================
// 介面說明請參考 select-game.js 開頭的註解

(function () {
  window.GAMES = window.GAMES || {};

  const NUM_COLORS = ["", "#1565c0", "#2e7d32", "#c62828", "#283593", "#6d4c41", "#00838f", "#424242", "#757575"];

  let question = null;
  let ctx = null;
  let size = 5;
  let mineCount = 4;
  let mineGrid = [];
  let revealed = [];
  let minesPlaced = false;

  function neighbors(index) {
    const row = Math.floor(index / size);
    const col = index % size;
    const result = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < size && c >= 0 && c < size) {
          result.push(r * size + c);
        }
      }
    }
    return result;
  }

  function countAdjacentMines(index) {
    return neighbors(index).filter((i) => mineGrid[i]).length;
  }

  // 玩家點的第一格保證不是地雷，才隨機灑地雷，避免一開局就爆炸
  function placeMines(excludeIndex) {
    const total = size * size;
    const candidates = [];
    for (let i = 0; i < total; i++) {
      if (i !== excludeIndex) candidates.push(i);
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    candidates.slice(0, mineCount).forEach((i) => {
      mineGrid[i] = true;
    });
    minesPlaced = true;
  }

  function revealCell(index) {
    if (revealed[index]) return;
    revealed[index] = true;

    if (mineGrid[index]) return;

    // 周圍沒有地雷的話，自動展開相鄰空白區域（經典踩地雷手感）
    if (countAdjacentMines(index) === 0) {
      neighbors(index).forEach((i) => {
        if (!revealed[i]) revealCell(i);
      });
    }
  }

  function render() {
    ctx.tileGrid.className = "tile-grid";
    ctx.tileGrid.innerHTML = "";
    const total = size * size;

    for (let i = 0; i < total; i++) {
      const tile = document.createElement("div");
      tile.className = "tile";

      if (revealed[i]) {
        tile.classList.add("revealed");
        if (mineGrid[i]) {
          tile.classList.add("mine-hit");
          tile.textContent = "💣";
        } else {
          const count = countAdjacentMines(i);
          if (count > 0) {
            tile.textContent = String(count);
            tile.style.color = NUM_COLORS[count];
          }
        }
      } else {
        tile.classList.add("covered");
        tile.addEventListener("click", () => handleClick(i));
      }

      ctx.tileGrid.appendChild(tile);
    }
  }

  function handleClick(index) {
    if (!minesPlaced) placeMines(index);
    revealCell(index);

    if (revealed[index] && mineGrid[index]) {
      render();
      ctx.setFeedback("踩到地雷了，重新來一次這關", "error");
      setTimeout(() => reset(), 1200);
      return;
    }

    render();
    checkWin();
  }

  function checkWin() {
    const total = size * size;
    const safeTotal = total - mineCount;
    let safeRevealed = 0;
    for (let i = 0; i < total; i++) {
      if (revealed[i] && !mineGrid[i]) safeRevealed++;
    }
    if (safeRevealed === safeTotal) {
      ctx.setFeedback("全部安全方格都找到了！", "success");
      setTimeout(() => ctx.onComplete(), 600);
    }
  }

  function reset() {
    size = question.size || 5;
    mineCount = question.mineCount || 4;
    minesPlaced = false;
    mineGrid = new Array(size * size).fill(false);
    revealed = new Array(size * size).fill(false);
    ctx.tileGrid.style.setProperty("--grid-size", size);
    ctx.setFeedback("", "");
    render();
  }

  window.GAMES.minesweeper = {
    start(q, gameCtx) {
      question = q;
      ctx = gameCtx;
      ctx.gridSub.textContent = "點格子翻開，小心別踩到地雷";
      reset();
    }
    // 踩地雷不需要「驗證」按鈕，靠點格子直接判定，所以不用實作 handleVerify
  };
})();
