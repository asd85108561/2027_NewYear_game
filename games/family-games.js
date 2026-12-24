(() => {
  function board(ctx, name, click) {
    const grid = ctx.tileGrid;
    grid.className = "tile-grid " + name;
    grid.style.setProperty("--grid-size", 4);
    grid.replaceChildren();
    return Array.from({length: 16}, (_, i) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "tile";
      cell.onclick = () => click(i);
      grid.append(cell);
      return cell;
    });
  }

  window.GAMES.memory = {
    start(q, ctx) {
      const symbols = ["🍊","🧨","🐑","🍍","🥟","🌸","🏮","🪙"];
      const deck = shuffleArray([...symbols, ...symbols], ctx.rng);
      const matched = new Set();
      let first = null, busy = true;
      const cells = board(ctx, "memory", flip);
      cells.forEach((cell, i) => {
        cell.disabled = true;
        cell.textContent = deck[i];
      });
      ctx.gridSub.textContent = "先記住圖案，3 秒後蓋上紅包";
      function cover(i) {
        cells[i].disabled = false;
        cells[i].textContent = "🧧";
      }
      setTimeout(() => {
        deck.forEach((_, i) => cover(i));
        busy = false;
        ctx.gridSub.textContent = "每次翻兩張，配錯可再試，不限次數";
      }, 3000);

      function flip(i) {
        if (busy || i === first || matched.has(i)) return;
        cells[i].textContent = deck[i];
        cells[i].disabled = true;
        if (first === null) {
          first = i;
          return;
        }
        const other = first;
        first = null;
        if (deck[i] !== deck[other]) {
          busy = true;
          setTimeout(() => {
            cover(i);
            cover(other);
            busy = false;
          }, 850);
          return;
        }
        for (const k of [other, i]) {
          matched.add(k);
          cells[k].classList.add("paired");
        }
        ctx.setFeedback(`已配對 ${matched.size / 2} / 8`, "success");
        if (matched.size === 16) setTimeout(ctx.onComplete, 650);
      }
    }
  };

  // 三種短路線可水平或垂直翻轉。允許原路返回，走錯不會被困住。
  window.GAMES.lamb = {
    start(q, ctx) {
      const map = pickRandom([
        "S..#"+".#G."+"G#.."+"...H",
        "S.G."+"##.."+"G..#"+"..H.",
        "S#G."+"...#"+"#G.."+"..#H"
      ], ctx.rng);
      const mask = (ctx.rng() < .5 ? 3 : 0) | (ctx.rng() < .5 ? 12 : 0);
      const tiles = Array.from(map, (_, i) => map[i ^ mask]);
      let pos = tiles.indexOf("S"), left = 2, done = false;
      const cells = board(ctx, "lamb", move);
      const hint = document.createElement("button");
      hint.className = "lamb-hint";
      hint.textContent = "提示一步";
      ctx.gridSub.replaceChildren("點綠格移動，可回頭 ", hint);
      const target = () => left ? "G" : "H";
      function neighbors(i) {
        return [i-4, i+4, i-1, i+1].filter(j =>
          j >= 0 && j < 16 && Math.abs(i%4 - j%4) <= 1 &&
          tiles[j] !== "#" && !(left && tiles[j] === "H"));
      }
      function paint() {
        const next = neighbors(pos);
        cells.forEach((cell, i) => {
          cell.textContent = i === pos ? "🐑" : ({"#":"🪨", G:"🌿", H:"🏠"}[tiles[i]] || "");
          cell.disabled = done || !next.includes(i);
          cell.classList.remove("suggested");
          cell.setAttribute("aria-label", cell.textContent || `第 ${i+1} 格`);
        });
        ctx.setFeedback(done ? "小羊回家了！" : left ? `還有 ${left} 叢草` : "可以回家了！", "success");
      }
      function move(i) {
        if (done || !neighbors(pos).includes(i)) return;
        pos = i;
        if (tiles[i] === "G") {
          tiles[i] = ".";
          left--;
        }
        done = tiles[i] === "H";
        paint();
        if (done) {
          hint.disabled = true;
          setTimeout(ctx.onComplete, 600);
        }
      }
      hint.onclick = () => {
        const queue = [[pos, null]], seen = new Set([pos]);
        for (const [i, first] of queue) {
          if (tiles[i] === target()) {
            cells[first].classList.add("suggested");
            return;
          }
          for (const j of neighbors(i)) {
            if (seen.has(j)) continue;
            seen.add(j);
            queue.push([j, first ?? j]);
          }
        }
      };
      paint();
    }
  };
})();
