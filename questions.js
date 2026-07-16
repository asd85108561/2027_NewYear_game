// ============================================
// 題目資料設定檔
// ============================================
//
// 題目改成「題庫」方式管理：每個分類（knowledge / logic / idiom / news）底下
// 可以放很多題。遊戲開始時會用當下時間當種子，從每個分類隨機抽一題出來，
// 而且同一題裡的選項順序也會被打亂，所以每次玩畫面都會有點不一樣。
//
// 想加新題目：只要照格式往對應分類的陣列裡面加就好，不用管順序或數量，
// 程式會自動處理隨機抽題跟洗牌選項。
//
// ---------- 每題的欄位說明 ----------
// prompt      -> 這一關上方顯示的題目說明
// size        -> 方格邊長，可省略，預設 3（3x3 = 9格）。4 -> 16格，5 -> 25格，2 -> 4格
// type        -> 這一關的玩法，可省略，預設 "select"（多選正確方格）
//                踩地雷關卡要設 "minesweeper"，並改用 mineCount 欄位而不是 options
// shuffle     -> 可省略，預設 true（選項位置每次隨機打亂）。
//                如果題目敘述依賴畫面位置（例如「左邊的方格」「上面的方格」），
//                要設成 false，否則洗牌後文字會跟畫面對不上
// options     -> （select 玩法專用）每一格的內容，每格需要：
//                  type: "emoji" / "text" / "image" / "statement"（見下方說明）
//                  value: 顯示內容
//                  label: 選填，圖片的替代文字說明
//                  correct: true / false，是否為正確答案
//
// options 裡 type 的差異：
//   "emoji"     -> 大大的 emoji 符號
//   "text"      -> 一般短文字（例如成語、數字）
//   "image"     -> 圖片，value 填路徑（例如 assets/images/xxx.png）
//   "statement" -> 一整句話（例如邏輯題的敘述句），字會自動換行、字級較小

const QUESTION_POOLS = {

  // ---------- 生活常識 / 科普 ----------
  knowledge: [
    {
      prompt: "請選出所有「屬於水果」的方格",
      size: 3,
      options: [
        { type: "emoji", value: "🍎", label: "蘋果", correct: true },
        { type: "emoji", value: "🚗", label: "汽車", correct: false },
        { type: "text",  value: "紅包",              correct: false },
        { type: "emoji", value: "🍌", label: "香蕉", correct: true },
        { type: "emoji", value: "🍇", label: "葡萄", correct: true },
        { type: "text",  value: "桌子",              correct: false },
        { type: "emoji", value: "🐟", label: "魚",   correct: false },
        { type: "emoji", value: "🍊", label: "橘子", correct: true },
        { type: "text",  value: "鞭炮",              correct: false }
      ]
    }
    // 這題偏簡單，之後選定「生活小知識」風格的候選題目後，會換成更有記憶點的題目
  ],

  // ---------- 數學 / 邏輯 ----------
  // 2x2 自我指涉邏輯題：每格都是一句話，玩家要推理出「這句話是真是假」，
  // 而且「是真話」就代表這格要被選取，「是假話」就代表不選。
  // 有些句子是恆真句/恆假句（例如「1+1=2」），可以直接當推理的起點；
  // 有些句子會指涉別的格子，需要配合其他格子的結果一起推理。
  //
  // 注意：這些題目的敘述都用了「左邊」「上面」這種依賴畫面位置的說法，
  // 所以都標記 shuffle: false，選項位置固定、不會被隨機打亂
  logic: [
    {
      prompt: "請找出所有「說的是真話」的方格",
      size: 2,
      shuffle: false,
      options: [
        { type: "statement", value: "右下角的方格也要被選取。", correct: true },
        { type: "statement", value: "左邊的方格說的是假話。",   correct: false },
        { type: "statement", value: "上面的方格沒有被選取。",   correct: false },
        { type: "statement", value: "這一輪剛好有兩格是正確的。", correct: true }
      ]
    },
    {
      // 恆真句 + 恆假句 + 自我指涉句混搭：左上、右上是固定對錯的知識句，
      // 左下、右下靠推理另外兩句
      prompt: "請找出所有「說的是真話」的方格",
      size: 2,
      shuffle: false,
      options: [
        { type: "statement", value: "台灣的國花是梅花。",       correct: true },   // 左上，恆真
        { type: "statement", value: "地球有兩個月亮。",         correct: false },  // 右上，恆假
        { type: "statement", value: "右邊的方格有被選取。",     correct: false },  // 左下
        { type: "statement", value: "左上角的方格是對的。",     correct: true }    // 右下
      ]
    },
    {
      prompt: "請找出所有「說的是真話」的方格",
      size: 2,
      shuffle: false,
      options: [
        { type: "statement", value: "地球是方的。",             correct: false },  // 左上，恆假
        { type: "statement", value: "1+1=2。",                  correct: true },   // 右上，恆真
        { type: "statement", value: "上面的方格是對的。",       correct: false },  // 左下
        { type: "statement", value: "右上角的方格也是對的。",   correct: true }    // 右下
      ]
    },
    {
      // 這題故意設計成 3 格對、1 格錯，增加變化，不是每次都恰好兩格
      prompt: "請找出所有「說的是真話」的方格",
      size: 2,
      shuffle: false,
      options: [
        { type: "statement", value: "台灣最高的山是玉山。",         correct: true },   // 左上，恆真
        { type: "statement", value: "把常溫的水加熱到100度會結冰。", correct: false },  // 右上，恆假
        { type: "statement", value: "左上角的方格和我一樣都是對的。", correct: true },  // 左下
        { type: "statement", value: "右上角的方格是錯的。",         correct: true }    // 右下
      ]
    }
  ],

  // ---------- 成語 / 國文 ----------
  idiom: [
    {
      prompt: "請選出所有「跟馬有關」的成語",
      size: 3,
      options: [
        { type: "text", value: "馬到成功", correct: true },
        { type: "text", value: "守株待兔", correct: false },
        { type: "text", value: "一馬當先", correct: true },
        { type: "text", value: "畫蛇添足", correct: false },
        { type: "text", value: "龍馬精神", correct: true },
        { type: "text", value: "對牛彈琴", correct: false },
        { type: "text", value: "天馬行空", correct: true },
        { type: "text", value: "亡羊補牢", correct: false },
        { type: "text", value: "騎虎難下", correct: false }
      ]
    }
  ],

  // ---------- 西洋棋一步將死 ----------
  // 套用跟其他題目一樣的「選格子」引擎，只是選項內容變成一步一步的候選走法，
  // 玩家要判斷哪一步能讓黑方國王無路可逃
  chess: [
    {
      prompt: "♚ 黑王在 a8，♛ 白后在 b6，♔ 白王在 c6，輪到白方，哪一步能將死黑方？",
      size: 3,
      options: [
        { type: "text", value: "后走到 b7（將死）", correct: true },
        { type: "text", value: "后走到 a7",          correct: false },
        { type: "text", value: "后走到 b8",          correct: false },
        { type: "text", value: "后走到 c7",          correct: false },
        { type: "text", value: "后走到 a6",          correct: false },
        { type: "text", value: "王走到 d6",          correct: false },
        { type: "text", value: "后走到 c8",          correct: false },
        { type: "text", value: "后走到 b5",          correct: false },
        { type: "text", value: "王走到 c7",          correct: false }
      ]
    }
  ],

  // ---------- 溫和時事 ----------
  // 先留空，年底會請 Claude 重新搜尋當年度資訊再補上一批
  news: [],

  // ---------- 圖片辨識題（例如「下列何者是山羊？」） ----------
  // 這類題目的選項不是寫死的，而是從下面的 IMAGE_POOLS 隨機挑圖片組成，
  // 每次玩都會抽到不同張圖、位置也不一樣
  identify: [
    {
      prompt: "下列何者是山羊？",
      size: 3,          // 3x3 = 9 格
      imageSet: "goat", // 對應 IMAGE_POOLS.goat
      correctCount: 3   // 9 格裡有 3 格是正確答案（山羊），其餘 6 格是別的動物
    }
  ],

  // ---------- 踩地雷關卡設定 ----------
  minesweeper: [
    { type: "minesweeper", prompt: "小心地雷！翻開所有安全的方格", size: 5, mineCount: 4 },
    { type: "minesweeper", prompt: "小心地雷！翻開所有安全的方格", size: 4, mineCount: 3 }
  ],

  // ---------- 熄燈禁區設定 ----------
  lightsout: [
    { type: "lightsout", prompt: "熄燈禁區！把整個盤面的燈都關掉", size: 3, moves: 5 }
  ]
};

// 這一輪遊戲要出的關卡分類順序，程式會照這個順序、每個分類隨機抽一題。
// 之後要調整關卡數量、順序，或是把 news / identify 加進來，改這個陣列就好。
//
// 注意：identify 分類要等 IMAGE_POOLS 裡有足夠的圖片檔名之後再加進來，
// 不然畫面上的格子會不夠、或是重複同一張圖
const LEVEL_PLAN = ["knowledge", "logic", "idiom", "chess", "lightsout", "minesweeper"];

// ============================================
// 圖片素材清單
// ============================================
// GitHub Pages 是純靜態網站，沒辦法自動掃描資料夾內容，
// 所以圖片放進資料夾之後，還要「手動」把檔名加進下面對應的陣列，
// 抽題的時候才抽得到。只要複製貼上檔名就好，不用改其他程式。
//
// 山羊題的圖片請放在：
//   assets/images/goat/correct/  -> 放山羊的照片（例如 goat001.png）
//   assets/images/goat/wrong/    -> 放長得像山羊但不是山羊的照片（例如 goat101.png）
//
// 建議至少準備：correct 3~5 張、wrong 6~10 張，這樣同一題重複玩也比較不會每次都看到一樣的照片
const IMAGE_POOLS = {
  goat: {
    correct: [
      // 範例，之後把實際檔名貼上來，取消註解就好：
      // "assets/images/goat/correct/goat001.png",
      // "assets/images/goat/correct/goat002.png",
      // "assets/images/goat/correct/goat003.png"
    ],
    wrong: [
      // 範例：
      // "assets/images/goat/wrong/goat101.png",
      // "assets/images/goat/wrong/goat102.png"
    ]
  }
};

// 通關後獎勵畫面的文字，之後想改獎品直接改這裡就好
const PRIZE_TEXT = "中獎了，獲得紅包一包";
