// ============================================
// 玩法模組：西洋棋一步將死
// ============================================
// 介面說明請參考 select-game.js 開頭的註解
//
// 這不是完整的西洋棋引擎，不會檢查一般走法合不合法，也沒有 AI 對手。
// 因為題目本身就是「一步將死」，玩家只需要點選白方的棋子，
// 再點目標格子，程式只會判斷「這步是不是題目設定的正解」。

(function () {
  window.GAMES = window.GAMES || {};

  const names = { k: "王", q: "后", r: "車", b: "象", n: "馬", p: "兵" };
  // 棋子共用 48 × 48 的畫布，避免系統字型或表情符號改變外觀。
  const shapes = {
    k: `<path d="M24 4v12M19 8h10" stroke-width="3.6"/>
        <path d="M12 32C-2 16 13 10 21 18Q24 7 27 18C35 10 50 16 36 32L35 37H13Z"/>
        <path d="M12 31Q24 27 36 31M24 20v8" class="detail"/>`,
    q: `<path d="M13 36L6 13L17 23L15 9L22 22L24 6L27 22L33 9L31 23L42 13L35 36Z"/>
        <circle cx="6" cy="13" r="2.5"/><circle cx="15" cy="9" r="2.5"/>
        <circle cx="24" cy="6" r="2.5"/><circle cx="33" cy="9" r="2.5"/>
        <circle cx="42" cy="13" r="2.5"/><path d="M13 31Q24 27 35 31" class="detail"/>`,
    r: `<path d="M10 8h6v6h5V8h6v6h5V8h6v11l-6 5v8l4 5H12l4-5v-8l-6-5Z"/>
        <path class="detail" d="M11 19h26M16 24h16M16 32h16"/>`,
    b: `<circle cx="24" cy="7" r="3"/>
        <path d="M24 10Q4 25 18 31L12 37H36L30 31Q44 25 24 10Z"/>
        <path d="M29 15l-7 9M18 31h12" class="detail"/>`,
    n: `<path d="M12 37Q15 31 24 24L25 20L12 28Q5 28 6 22L14 12L13 6L20 9L25 5L26 10Q40 13 38 37Z"/>
        <path d="M26 14Q34 19 33 32M16 16l2-1M10 23h.5" class="detail"/>`,
    p: `<path d="M12 37Q12 31 19 26L17 23Q14 21 19 18A8 8 0 1 1 29 18Q34 21 31 23L29 26Q36 31 36 37Z"/>
        <path d="M19 25h10" class="detail"/>`
  };
  function pieceIcon({piece, color}) {
    return `<svg viewBox="0 0 48 48" class="piece-${color}" aria-hidden="true">
      ${shapes[piece]}
      <path d="M12 36H36L40 41V43H8V41Z"/>
      <path class="detail" d="M13 37h22"/>
    </svg>`;
  }

  const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

  let question = null;
  let ctx = null;
  let pieces = null; // { "b6": { piece: "q", color: "w" }, ... }
  let selected = null;
  let solved = false;

  function squareColor(square) {
    const file = FILES.indexOf(square[0]);
    const rank = parseInt(square[1], 10);
    return (file + rank) % 2 === 0 ? "light" : "dark";
  }

  function setupPieces(q) {
    pieces = {};
    q.pieces.forEach((p) => {
      pieces[p.square] = { piece: p.piece, color: p.color };
    });
  }

  function render() {
    ctx.gridSub.textContent = solved ? "黑王已無路可逃" : selected
      ? `已選白${names[pieces[selected].piece]}（${selected}），請點目的格`
      : "先點白棋，再點要移動到的格子";
    const focus = ctx.tileGrid.contains(document.activeElement) && document.activeElement.dataset.square;
    ctx.tileGrid.className = "chess-board";
    ctx.tileGrid.innerHTML = "";

    for (let rank = 8; rank >= 1; rank--) {
      for (let f = 0; f < 8; f++) {
        const square = FILES[f] + rank;
        const cell = document.createElement("button");
        cell.type = "button";
        cell.dataset.square = square;
        cell.className = "chess-square " + squareColor(square);
        if (selected === square) cell.classList.add("selected");

        const occupant = pieces[square];
        const label = occupant ? (occupant.color === "w" ? "白" : "黑") + names[occupant.piece] : "空格";
        cell.setAttribute("aria-label", square + " " + label);
        cell.setAttribute("aria-pressed", String(selected === square));
        if (occupant) cell.innerHTML = pieceIcon(occupant);
        if (f === 0) cell.dataset.rank = rank;
        if (rank === 1) cell.dataset.file = FILES[f];

        cell.addEventListener("click", () => handleClick(square));
        ctx.tileGrid.appendChild(cell);
      }
    }
    if (focus) ctx.tileGrid.querySelector(`[data-square="${focus}"]`).focus({preventScroll:true});
  }

  function handleClick(square) {
    if (solved) return;
    ctx.setFeedback("再點同一枚棋子可取消選取", "");
    const occupant = pieces[square];

    // 點同一格：取消選取
    if (selected === square) {
      selected = null;
      render();
      return;
    }

    // 點自己的棋子：切換選取的棋子
    if (occupant && occupant.color === "w") {
      selected = square;
      render();
      return;
    }

    // 已經選好棋子，點別的格子：嘗試移動
    if (selected) {
      attemptMove(selected, square);
    }
  }

  function attemptMove(from, to) {
    const sol = question.solution;

    if (from === sol.from && to === sol.to) {
      solved = true;
      pieces[to] = pieces[from];
      delete pieces[from];
      selected = null;
      render();
      ctx.setFeedback("將死！", "success");
      setTimeout(() => ctx.onComplete(), 700);
    } else {
      selected = null;
      render();
      ctx.setFeedback("這一步沒有將死，再試一次", "error");
    }
  }

  window.GAMES["chess-mate1"] = {
    start(q, gameCtx) {
      question = q;
      ctx = gameCtx;
      selected = null;
      setupPieces(q);
      solved = false;
      ctx.setFeedback("再點同一枚棋子可取消選取", "");
      render();
    }
    // 這關靠點格子直接判定過關，不需要「驗證」按鈕
  };
})();
