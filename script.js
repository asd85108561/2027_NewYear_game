// ============================================
// 主流程：畫面切換、驗證動畫、刮刮樂互動
// 各關卡的實際玩法邏輯在 games/ 資料夾底下，
// 這個檔案只負責「串起整個遊戲流程」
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
let scratchCtx = null;
let isScratching = false;
let runQuestions = [];
let currentRng = null;

// 從圖片清單（IMAGE_POOLS）隨機挑圖片組成一題的選項
// correctCount 張圖放「正確」資料夾，其餘格數放「錯誤」資料夾
function buildImageOptions(picked, rng) {
  const pool = IMAGE_POOLS[picked.imageSet];
  const size = picked.size || 3;
  const totalCells = size * size;
  const correctCount = Math.min(picked.correctCount || 1, pool.correct.length);
  const wrongCount = totalCells - correctCount;

  const correctPicks = shuffleArray(pool.correct, rng).slice(0, correctCount);
  const wrongPicks = shuffleArray(pool.wrong, rng).slice(0, wrongCount);

  if (correctPicks.length + wrongPicks.length < totalCells) {
    console.warn(
      `圖片題 "${picked.imageSet}" 的圖片數量不夠填滿 ${size}x${size} 格，請到 questions.js 的 IMAGE_POOLS 補上更多圖片檔名`
    );
  }

  const options = [
    ...correctPicks.map((path) => ({ type: "image", value: path, correct: true })),
    ...wrongPicks.map((path) => ({ type: "image", value: path, correct: false }))
  ];

  return shuffleArray(options, rng);
}

// 從題庫（QUESTION_POOLS）跟關卡順序（LEVEL_PLAN）建立這一輪實際要玩的題目清單。
// 用種子亂數挑題、洗牌選項，讓每次玩都會有點不一樣，但同一輪遊戲內的隨機性是固定的。
function buildRunQuestions(rng) {
  // 同一輪的圖片題共用一疊洗好的照片，依序取出。
  const photos = shuffleArray(QUESTION_POOLS.knowledge, rng);
  return LEVEL_PLAN.map((poolName) => {
    const pool = QUESTION_POOLS[poolName];
    const picked = poolName === "knowledge" ? photos.pop() : pickRandom(pool, rng);
    if (picked.bank) return { ...picked, options: drawStatements(picked.bank, rng) };

    // 圖片辨識題：選項要從 IMAGE_POOLS 動態組出來
    if (picked.imageSet) {
      return { ...picked, options: buildImageOptions(picked, rng) };
    }

    // 沒有 options 陣列的玩法（踩地雷、西洋棋、熄燈禁區…）沒有選項可以洗牌，直接原樣回傳
    if (!picked.options) {
      return picked;
    }

    // shuffle: false 的題目（例如敘述依賴畫面位置的邏輯題）要保持原本順序
    if (picked.shuffle === false) {
      return picked;
    }

    return { ...picked, options: shuffleArray(picked.options, rng) };
  });
}

// 提供給每個玩法模組使用的共用工具（見 games/*.js 開頭註解說明介面）
const gameCtx = {
  tileGrid,
  gridSub,
  rng: () => currentRng(),
  setFeedback(text, type) {
    feedback.textContent = text;
    feedback.className = "feedback" + (type ? " " + type : "");
  },
  onComplete() {
    currentQuestionIndex++;
    if (currentQuestionIndex < runQuestions.length) {
      startQuestion();
    } else {
      showWin();
    }
  }
};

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
      currentRng = createSeededRandom(Date.now());
      runQuestions = buildRunQuestions(currentRng);
      startQuestion();
      gridOverlay.classList.remove("hidden");
    }, 500);
  }, 900);
});

// ---------- 顯示目前這一題：依 type 交給對應的玩法模組處理 ----------
function startQuestion() {
  verifyBtn.disabled = false;
  const q = runQuestions[currentQuestionIndex];
  const type = q.type || "select";

  gameCtx.setFeedback("", "");
  gridPrompt.textContent = q.prompt;
  gridProgress.textContent = `第 ${currentQuestionIndex + 1} / ${runQuestions.length} 關`;

  // 數字與多選題需要顯示驗證按鈕，其餘玩法靠互動本身判定過關
  verifyBtn.classList.toggle("hidden", type !== "select" && type !== "digits");

  const gameModule = window.GAMES && window.GAMES[type];
  if (!gameModule) {
    console.error(`找不到對應的玩法模組："${type}"，請確認 games/ 資料夾裡有對應檔案`);
    return;
  }
  gameModule.start(q, gameCtx);
}

// ---------- 驗證按鈕：轉交給目前這關的玩法模組處理 ----------
verifyBtn.addEventListener("click", () => {
  const q = runQuestions[currentQuestionIndex];
  const type = q.type || "select";
  const gameModule = window.GAMES && window.GAMES[type];
  if (gameModule && typeof gameModule.handleVerify === "function") {
    gameModule.handleVerify();
  }
});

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

  scratchCtx.fillStyle = "#c9a15a";
  scratchCtx.fillRect(0, 0, rect.width, rect.height);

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
