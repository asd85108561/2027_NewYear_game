// 模擬驗證碼。使用字串比對，保留開頭的 0。
(() => {
  let verify;
  window.GAMES.digits = {
    handleVerify() { verify(); },
    start(q, ctx) {
      const grid = ctx.tileGrid;
      grid.className = "digits-panel";
      grid.innerHTML = `
        <canvas width="552" height="180" aria-label="四位數驗證碼"></canvas>
        <button type="button">↻ 換一張</button>
        <input type="text" inputmode="numeric" enterkeyhint="done"
          aria-label="輸入四位數驗證碼" autocomplete="off" placeholder="輸入 4 位數字">`;
      ctx.gridSub.textContent = "由左到右輸入，看不清楚可以換一張";
      const canvas = grid.querySelector("canvas");
      const pen = canvas.getContext("2d");
      const input = grid.querySelector("input");
      const refresh = grid.querySelector("button");
      const rng = ctx.rng;
      let answer = "";
      function draw() {
        // 排除上一組，讓換圖一定有不同的數字。
        let n = Math.floor(rng() * (answer ? 9999 : 10000));
        if (answer && n >= Number(answer)) n++;
        answer = String(n).padStart(4, "0");
        input.value = "";
        ctx.setFeedback("", "");
        pen.fillStyle = "#edf3fa";
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.fillStyle = "#a9c2db";
        for (let i = 0; i < 220; i++) pen.fillRect(rng()*552, rng()*180, 3, 3);
        pen.lineWidth = 3;
        pen.strokeStyle = "#99b7d4";
        for (let i = 0; i < 3; i++) {
          pen.beginPath();
          pen.moveTo(0, rng()*180);
          pen.bezierCurveTo(150, rng()*200, 400, rng()*180, 552, rng()*180);
          pen.stroke();
        }
        pen.font = "bold 112px sans-serif";
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        for (let i = 0; i < 4; i++) {
          pen.save();
          pen.translate(96 + i*120, 82 + rng()*18);
          pen.rotate((rng() - .5)*.35);
          pen.fillStyle = i%2 ? "#244069" : "#135d67";
          pen.fillText(answer[i], 0, 0);
          pen.restore();
        }
      }
      verify = () => {
        if (input.disabled) return;
        if (input.value !== answer) {
          ctx.setFeedback(input.value.length < 4 ? "請輸入完整的 4 位數字" : "數字不對，再試一次", "error");
          input.focus();
          input.select();
          return;
        }
        refresh.disabled = input.disabled = true;
        ctx.setFeedback("驗證成功", "success");
        setTimeout(ctx.onComplete, 450);
      };
      input.oninput = () => {
        input.value = input.value.normalize("NFKC").replace(/\D/g, "").slice(0, 4);
        ctx.setFeedback("", "");
      };
      input.onkeydown = e => {
        if (e.key === "Enter" && !e.isComposing) verify();
      };
      refresh.onclick = draw;
      draw();
    }
  };
})();
