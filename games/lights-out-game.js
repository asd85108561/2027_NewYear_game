// ============================================
// 玩法模組：熄燈禁區（Lights Out）
// ============================================
// 介面說明請參考 select-game.js 開頭的註解
//
// 規則：點一格會讓「這格自己」跟「上下左右相鄰的格子」的燈一起切換開關，
// 目標是把整個盤面的燈全部關掉。
//
// 出題方式：從全部熄燈的狀態開始，隨機點幾下製造出一個盤面，
// 這樣保證這個盤面一定解得開（沿著同樣的格子逆向點一次就會回到全暗）

(function () {
  window.GAMES = window.GAMES || {};

  let question = null;
  let ctx = null;
  let size = 3;
  let lights = [];

  function neighborsIncludingSelf(index) {
    const row = Math.floor(index / size);
    const col = index % size;
    const result = [[row, col], [row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]];
    return result
      .filter(([r, c]) => r >= 0 && r < size && c >= 0 && c < size)
      .map(([r, c]) => r * size + c);
  }

  function toggle(index) {
    neighborsIncludingSelf(index).forEach((i) => {
      lights[i] = !lights[i];
    });
  }

  // 從全暗開始，隨機點幾下製造題目（保證解得開）
  function generatePuzzle(movesCount) {
    lights = new Array(size * size).fill(false);
    for (let i = 0; i < movesCount; i++) {
      toggle(Math.floor(ctx.rng() * size * size));
    }
    // 避免運氣不好隨機點完剛好又變回全暗，導致一開局就過關
    if (lights.every((v) => !v)) {
      toggle(Math.floor(ctx.rng() * size * size));
    }
  }

  function render() {
    ctx.tileGrid.className = "tile-grid";
    ctx.tileGrid.innerHTML = "";
    const total = size * size;

    for (let i = 0; i < total; i++) {
      const tile = document.createElement("div");
      tile.className = "tile lights-tile " + (lights[i] ? "lit" : "unlit");
      tile.textContent = lights[i] ? "💡" : "";

      tile.addEventListener("click", () => {
        toggle(i);
        render();
        checkWin();
      });

      ctx.tileGrid.appendChild(tile);
    }
  }

  function checkWin() {
    if (lights.every((v) => !v)) {
      ctx.setFeedback("全部熄燈成功！", "success");
      setTimeout(() => ctx.onComplete(), 600);
    }
  }

  window.GAMES.lightsout = {
    start(q, gameCtx) {
      question = q;
      ctx = gameCtx;
      size = q.size || 3;
      ctx.gridSub.textContent = "點格子讓它跟上下左右一起切換，把全部的燈都關掉";
      ctx.tileGrid.style.setProperty("--grid-size", size);
      generatePuzzle(q.moves || 5);
      render();
    }
    // 熄燈禁區不需要「驗證」按鈕，全暗的當下就直接判定過關
  };
})();
