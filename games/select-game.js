// ============================================
// 玩法模組：多選正確方格（原本驗證畫面的玩法）
// ============================================
//
// 所有玩法模組都遵守同一套介面，方便未來繼續加新玩法：
//   window.GAMES["某個玩法名稱"] = {
//     start(question, ctx)   -> 開始/重置這一關要顯示的畫面
//     handleVerify()          -> 選填，「驗證」按鈕被按下時要做的事
//   }
//
// ctx（由 script.js 提供）目前有：
//   ctx.tileGrid              -> 九宮格容器 DOM
//   ctx.gridSub                -> 副標題文字 DOM
//   ctx.setFeedback(text, type) -> 顯示提示文字（type 可傳 "success" / "error" / 空字串）
//   ctx.onComplete()           -> 這一關過關時呼叫，會自動接下一關或顯示中獎畫面

(function () {
  window.GAMES = window.GAMES || {};

  let question = null;
  let ctx = null;
  let selectedTiles = new Set();

  function updateHint() {
    if (question.bank === "sheep" || question.bank === "news") {
      const needed = question.options.filter(opt => opt.correct).length;
      ctx.gridSub.textContent = `請選 ${needed} 格　已選 ${selectedTiles.size} 格`;
    } else {
      ctx.gridSub.textContent = question.hint || "選好之後點選「驗證」";
    }
  }

  function render() {
    ctx.tileGrid.className = "tile-grid" + (question.bank ? " bank-grid" : "");
    ctx.tileGrid.innerHTML = "";
    ctx.tileGrid.style.setProperty("--grid-size", question.size || 3);

    question.options.forEach((opt, i) => {
      const tile = document.createElement("div");
      tile.className =
        "tile" +
        (opt.type === "text" ? " text-tile" : "") +
        (opt.type === "statement" ? " statement-tile" : "");
      if (selectedTiles.has(i)) tile.classList.add("selected");

      if (opt.type === "image") {
        const img = document.createElement("img");
        img.src = opt.value;
        img.alt = opt.label || "";
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        tile.appendChild(img);
      } else {
        tile.textContent = opt.value;
      }

      tile.addEventListener("click", () => {
        if (selectedTiles.has(i)) {
          selectedTiles.delete(i);
        } else {
          selectedTiles.add(i);
        }
        updateHint();
        tile.classList.toggle("selected", selectedTiles.has(i));
      });

      ctx.tileGrid.appendChild(tile);
    });
  }

  window.GAMES.select = {
    start(q, gameCtx) {
      question = q;
      ctx = gameCtx;
      selectedTiles = new Set();
      updateHint();
      ctx.setFeedback("", "");
      render();
    },

    handleVerify() {
      const correctIndexes = question.options
        .map((opt, i) => (opt.correct ? i : null))
        .filter((i) => i !== null);

      const isCorrect =
        correctIndexes.length === selectedTiles.size &&
        correctIndexes.every((i) => selectedTiles.has(i));

      if (isCorrect) {
        document.getElementById("verifyBtn").disabled = true;
        ctx.setFeedback("驗證成功", "success");
        setTimeout(() => ctx.onComplete(), 500);
      } else {
        const missed = correctIndexes.filter(i => !selectedTiles.has(i)).length;
        const extra = selectedTiles.size - correctIndexes.length + missed;
        ctx.setFeedback(question.bank
          ? `漏選 ${missed} 格，誤選 ${extra} 格，請再試一次`
          : "選擇不正確，請再試一次", "error");
      }
    }
  };
})();
