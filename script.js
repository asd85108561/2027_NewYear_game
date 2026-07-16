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
const gridProgress = document.getElementById("gridProgress");
const tileGrid = document.getElementById("tileGrid");
const feedback = document.getElementById("feedback");
const verifyBtn = document.getElementById("verifyBtn");

const winCode = document.getElementById("winCode");
const prizeText = document.getElementById("prizeText");
const restartBtn = document.getElementById("restartBtn");

let currentQuestionIndex = 0;
let selectedTiles = new Set();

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
  selectedTiles = new Set();
  feedback.textContent = "";
  feedback.className = "feedback";
  gridPrompt.textContent = q.prompt;
  gridProgress.textContent = `第 ${currentQuestionIndex + 1} / ${QUESTIONS.length} 關`;
  renderTiles(q);
}

// ---------- 畫出九宮格 ----------
function renderTiles(q) {
  tileGrid.innerHTML = "";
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

// ---------- 驗證按鈕：比對答案 ----------
verifyBtn.addEventListener("click", () => {
  const q = QUESTIONS[currentQuestionIndex];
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

// ---------- 全部過關：顯示中獎畫面 ----------
function showWin() {
  gridOverlay.classList.add("hidden");
  winOverlay.classList.remove("hidden");
  prizeText.textContent = PRIZE_TEXT;
  winCode.textContent = generateCode();
}

// 產生一組 4 碼通關碼，領獎時可用來簡單核對，避免直接偽造截圖文字
function generateCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// ---------- 回到首頁 ----------
restartBtn.addEventListener("click", () => {
  winOverlay.classList.add("hidden");
  robotCheckbox.classList.remove("checked", "loading");
  homeScreen.classList.remove("hidden");
});
