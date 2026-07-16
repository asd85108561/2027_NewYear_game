// ============================================
// 遊戲邏輯
// ============================================

const homeScreen = document.getElementById("homeScreen");
const checkOverlay = document.getElementById("checkOverlay");
const gridOverlay = document.getElementById("gridOverlay");
const winOverlay = document.getElementById("winOverlay");

const claimBtn = document.getElementById("claimBtn");
const robotCheckbox = document.getElementById("robotCheckbox");

const gridPrompt = document.getElementById("gridPrompt");
const gridSub = document.getElementById("gridSub");
const gridProgress = document.getElementById("gridProgress");
const tileGrid = document.getElementById("tileGrid");
const feedback = document.getElementById("feedback");
const verifyBtn = document.getElementById("verifyBtn");

const winCode = document.getElementById("winCode");
const prizeText = document.getElementById("prizeText");
const restartBtn = document.getElementById("restartBtn");
const scratchWrapper = document.getElementById("scratchWrapper");
const scratchCanvas = document.getElementById("scratchCanvas");

let currentQuestionIndex = 0;
let selectedTiles = new Set();
let scratchCtx = null;
let isScratching = false;

// 踩地雷關卡專用狀態
let mineGrid = null;
let mineRevealed = null;
let minesPlaced = false;
let currentMineSize = 0;
let currentMineCount = 0;

// ---------- 首頁按鈕：跳出第一層 checkbox 驗證 ----------
claimBtn.addEventListener("click", () => {
  homeScreen.classList.add("hidden");
  checkOverlay.classList.remove("hidden");
});

// ---------- checkbox 動畫：模仿驗證系統轉圈後打勾 ----------
robotCheckbox.addEventListener("click", () => {
  if (robotCheckbox.classList.contains("loading") || robotCheckbox.classList.contains("checked")) {
    return;
  }
  robotCheckbox.classList.add("loading");

  setTimeout(() => {
    robotCheckbox.classList.remove("loading");
    robotCheckbox.classList.add("checked");

    // 打勾後稍微停頓，再進入九宮格挑戰（模仿驗證系統跳出圖片挑戰的節奏）
    setTimeout(() => {
      checkOverlay.classList.add("hidden");
      currentQuestionIndex = 0;
      startQuestion();
      gridOverlay.classList.remove("hidden");
    }, 500);
  }, 900);
});

// ---------- 顯示目前這一題 ----------
function startQuestion() {
  const q = QUESTIONS[currentQuestionIndex];
  feedback.textContent = "";
  feedback.className = "feedback";
  gridPrompt.textContent = q.prompt;
  gridProgress.textContent = `第 ${currentQuestionIndex + 1} / ${QUESTIONS.length} 關`;

  if (q.type === "minesweeper") {
    gridSub.textContent = "點格子翻開，小心別踩到地雷";
    verifyBtn.classList.add("hidden");
    startMinesweeper(q);
  } else {
    gridSub.textContent = "選好之後點選「驗證」";
    verifyBtn.classList.remove("hidden");
    selectedTiles = new Set();
    renderTiles(q);
  }
}

// ---------- 畫出九宮格 ----------
function renderTiles(q) {
  tileGrid.innerHTML = "";
  tileGrid.style.setProperty("--grid-size", q.size || 3);
  q.options.forEach((opt, i) => {
    const tile = document.createElement("div");
    tile.className = "tile" + (opt.type === "text" ? " text-tile" : "");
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
      renderTiles(q);
    });

    tileGrid.appendChild(tile);
  });
}

// ---------- 驗證按鈕：比對答案（只用在多選題玩法） ----------
verifyBtn.addEventListener("click", () => {
  const q = QUESTIONS[currentQuestionIndex];
  if (q.type === "minesweeper") return;

  const correctIndexes = q.options
    .map((opt, i) => (opt.correct ? i : null))
    .filter((i) => i !== null);

  const isCorrect =
    correctIndexes.length === selectedTiles.size &&
    correctIndexes.every((i) => selectedTiles.has(i));

  if (isCorrect) {
    feedback.textContent = "驗證成功";
    feedback.className = "feedback success";
    setTimeout(() => {
      currentQuestionIndex++;
      if (currentQuestionIndex < QUESTIONS.length) {
        startQuestion();
      } else {
        showWin();
      }
    }, 500);
  } else {
    feedback.textContent = "選擇不正確，請再試一次";
    feedback.className = "feedback error";
  }
});

// ---------- 踩地雷玩法 ----------

function startMinesweeper(q) {
  currentMineSize = q.size || 5;
  currentMineCount = q.mineCount || 4;
  minesPlaced = false;
  mineGrid = new Array(currentMineSize * currentMineSize).fill(false);
  mineRevealed = new Array(currentMineSize * currentMineSize).fill(false);
  tileGrid.style.setProperty("--grid-size", currentMineSize);
  renderMinesweeper();
}

// 玩家點的第一格保證不是地雷，才隨機灑地雷（避免一開局就爆炸）
function placeMines(excludeIndex) {
  const total = currentMineSize * currentMineSize;
  const candidates = [];
  for (let i = 0; i < total; i++) {
    if (i !== excludeIndex) candidates.push(i);
  }
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  candidates.slice(0, currentMineCount).forEach((i) => {
    mineGrid[i] = true;
  });
  minesPlaced = true;
}

function mineNeighbors(index) {
  const row = Math.floor(index / currentMineSize);
  const col = index % currentMineSize;
  const result = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < currentMineSize && c >= 0 && c < currentMineSize) {
        result.push(r * currentMineSize + c);
      }
    }
  }
  return result;
}

function countAdjacentMines(index) {
  return mineNeighbors(index).filter((i) => mineGrid[i]).length;
}

function revealMineCell(index) {
  if (mineRevealed[index]) return;
  mineRevealed[index] = true;

  if (mineGrid[index]) {
    renderMinesweeper();
    feedback.textContent = "踩到地雷了，重新來一次這關";
    feedback.className = "feedback error";
    const q = QUESTIONS[currentQuestionIndex];
    setTimeout(() => {
      startMinesweeper(q);
    }, 1200);
    return;
  }

  // 周圍沒有地雷的話，自動展開相鄰的空白區域（經典踩地雷手感）
  if (countAdjacentMines(index) === 0) {
    mineNeighbors(index).forEach((i) => {
      if (!mineRevealed[i]) revealMineCell(i);
    });
  }
}

const MINE_NUM_COLORS = ["", "#1565c0", "#2e7d32", "#c62828", "#283593", "#6d4c41", "#00838f", "#424242", "#757575"];

function renderMinesweeper() {
  tileGrid.innerHTML = "";
  const total = currentMineSize * currentMineSize;

  for (let i = 0; i < total; i++) {
    const tile = document.createElement("div");
    tile.className = "tile";

    if (mineRevealed[i]) {
      tile.classList.add("revealed");
      if (mineGrid[i]) {
        tile.classList.add("mine-hit");
        tile.textContent = "💣";
      } else {
        const count = countAdjacentMines(i);
        if (count > 0) {
          tile.textContent = String(count);
          tile.style.color = MINE_NUM_COLORS[count];
        }
      }
    } else {
      tile.classList.add("covered");
      tile.addEventListener("click", () => {
        if (!minesPlaced) placeMines(i);
        revealMineCell(i);
        renderMinesweeper();
        checkMinesweeperWin();
      });
    }

    tileGrid.appendChild(tile);
  }
}

function checkMinesweeperWin() {
  const total = currentMineSize * currentMineSize;
  const safeTotal = total - currentMineCount;
  let safeRevealed = 0;
  for (let i = 0; i < total; i++) {
    if (mineRevealed[i] && !mineGrid[i]) safeRevealed++;
  }
  if (safeRevealed === safeTotal) {
    feedback.textContent = "全部安全方格都找到了！";
    feedback.className = "feedback success";
    setTimeout(() => {
      currentQuestionIndex++;
      if (currentQuestionIndex < QUESTIONS.length) {
        startQuestion();
      } else {
        showWin();
      }
    }, 600);
  }
}

// ---------- 全部過關：顯示中獎畫面 ----------
function showWin() {
  gridOverlay.classList.add("hidden");
  winOverlay.classList.remove("hidden");
  prizeText.textContent = PRIZE_TEXT;
  winCode.textContent = generateCode();
  requestAnimationFrame(initScratchCard);
}

// 產生一組 4 碼通關碼，領獎時可用來簡單核對，避免直接偽造截圖文字
function generateCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// ---------- 刮刮樂互動 ----------
function initScratchCard() {
  const rect = scratchWrapper.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  scratchCanvas.width = rect.width * dpr;
  scratchCanvas.height = rect.height * dpr;
  scratchCanvas.style.transition = "none";
  scratchCanvas.style.opacity = "1";
  scratchCanvas.style.pointerEvents = "auto";

  scratchCtx = scratchCanvas.getContext("2d");
  scratchCtx.scale(dpr, dpr);
  scratchCtx.globalCompositeOperation = "source-over";

  // 畫上刮刮樂塗層底色
  scratchCtx.fillStyle = "#c9a15a";
  scratchCtx.fillRect(0, 0, rect.width, rect.height);

  // 塗層上的提示文字
  scratchCtx.fillStyle = "#7a1518";
  scratchCtx.font = "bold 15px sans-serif";
  scratchCtx.textAlign = "center";
  scratchCtx.textBaseline = "middle";
  scratchCtx.fillText("👆 用手指刮開卡片", rect.width / 2, rect.height / 2);
}

function getScratchPos(e) {
  const rect = scratchCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function scratchAt(x, y) {
  scratchCtx.globalCompositeOperation = "destination-out";
  scratchCtx.beginPath();
  scratchCtx.arc(x, y, 20, 0, Math.PI * 2);
  scratchCtx.fill();
}

// 抽樣計算已刮開的面積比例，超過一半就整層淡出，直接露出完整獎品畫面
function checkScratchProgress() {
  const data = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let clearCount = 0;
  let sampleCount = 0;
  for (let i = 3; i < data.length; i += 4 * 6) {
    sampleCount++;
    if (data[i] === 0) clearCount++;
  }
  if (clearCount / sampleCount > 0.5) {
    scratchCanvas.style.transition = "opacity 0.4s";
    scratchCanvas.style.opacity = "0";
    scratchCanvas.style.pointerEvents = "none";
  }
}

scratchCanvas.addEventListener("pointerdown", (e) => {
  isScratching = true;
  const pos = getScratchPos(e);
  scratchAt(pos.x, pos.y);
});

scratchCanvas.addEventListener("pointermove", (e) => {
  if (!isScratching) return;
  const pos = getScratchPos(e);
  scratchAt(pos.x, pos.y);
  checkScratchProgress();
});

window.addEventListener("pointerup", () => {
  isScratching = false;
});

// ---------- 回到首頁 ----------
restartBtn.addEventListener("click", () => {
  winOverlay.classList.add("hidden");
  robotCheckbox.classList.remove("checked", "loading");
  homeScreen.classList.remove("hidden");
});
