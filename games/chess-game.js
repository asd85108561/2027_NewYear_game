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

  const PIECE_GLYPHS = {
    w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
    b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }
  };

  const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

  let question = null;
  let ctx = null;
  let pieces = null; // { "b6": { piece: "q", color: "w" }, ... }
  let selected = null;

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
    ctx.tileGrid.className = "chess-board";
    ctx.tileGrid.innerHTML = "";

    for (let rank = 8; rank >= 1; rank--) {
      for (let f = 0; f < 8; f++) {
        const square = FILES[f] + rank;
        const cell = document.createElement("div");
        cell.className = "chess-square " + squareColor(square);
        if (selected === square) cell.classList.add("selected");

        const occupant = pieces[square];
        if (occupant) {
          cell.textContent = PIECE_GLYPHS[occupant.color][occupant.piece];
        }

        cell.addEventListener("click", () => handleClick(square));
        ctx.tileGrid.appendChild(cell);
      }
    }
  }

  function handleClick(square) {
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
      ctx.gridSub.textContent = "點選白方棋子，再點目標格子移動";
      render();
    }
    // 這關靠點格子直接判定過關，不需要「驗證」按鈕
  };
})();
