// ============================================
// 題目資料設定檔
// ============================================
//
// 題目改成「題庫」方式管理：每個分類（knowledge / logic / sheep / news）底下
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
  digits: [{ type: "digits", prompt: "請輸入圖片中的 4 位數字" }],
  memory: [{ type: "memory", prompt: "紅包記憶配對｜找出八對圖案" }],
  lamb: [{ type: "lamb", prompt: "迷途羔羊｜吃完兩叢草再回家" }],

  // 從左上往右下編號 1–9。圖片不可洗牌。
  knowledge: [
    ["bus", "公車", [4,5,6,7,8,9]],
    ["bike", "腳踏車", [2,4,5,6,7,8,9]],
    ["hydrant", "消防栓", [2,4,5,6,8,9]]
  ].map(([id, target, answers]) => ({
    prompt: `請選出所有包含「${target}」的方格`,
    hint: "只露出一部分也算，影子不算",
    shuffle: false,
    options: Array.from({ length: 9 }, (_, i) => ({
      type: "image", value: `assets/${id}-${i}.jpg`,
      label: `照片第 ${i + 1} 格`, correct: answers.includes(i + 1)
    }))
  })),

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

  sheep: [{ prompt: "羊年小知識｜選出所有正確敘述", size: 3, bank: "sheep" }],
  // 西洋棋一步將死。每列為白方、黑方、唯一解（起點＋終點）。
  // K 王、Q 后、R 車、B 象、N 馬、P 兵。大寫白方，小寫黑方。
  chess: [
    ["Qb6 Kc6", "ka8", "b6b7"], // Qb7#
    ["Kg1 Re2", "kg8 pf7 pg7 ph7", "e2e8"], // Re8#
    ["Kc2 Nd6", "kh8 rg8 pg7 ph7", "d6f7"], // Nf7#
    ["Kf8 Qf6", "kh7 ph6 pg6", "f6g7"], // Qg7#
    ["Ka6 Qd4", "rb8 ka8 pa7", "d4a7"], // Qxa7#
    ["Kh6 Nf5 Bf4", "kh8 bg8", "f4e5"], // Be5#
    ["Kf7 Rf6 Pg5", "kh7 bh6", "f6h6"], // Rxh6#
    ["Pf4 Ne3 Kg2", "nh5 kh4 pg4", "e3f5"], // Nf5#
    ["Kc7 Pb6 Nb4", "nb8 ka8 pa7", "b6b7"], // b7#
    ["Re6 Kf4 Bh3", "rh6 kh5 ph4", "h3g4"], // Bg4#
    ["Ka3 Qb1", "pa6 ka5 rb4 na4", "b1b4"], // Qxb4#
    ["Kc8 Ba6 Bb4", "ka8 nb7 pa7", "a6b7"], // Bxb7#
    ["Kg7 Pg6 Bg5 Nc4", "ke8 bd7", "c4d6"], // Nd6#
    ["Re8 Kg5 Re5", "kf7 re7", "e5e7"], // R5xe7#
    ["Kf5 Ne4 Qa3", "pd5 kd4 pc4 pe3", "a3c3"], // Qc3#
    ["Kf8 Ph6 Ne6", "kh8 ph7 pg7", "h6g7"], // hxg7#
    ["Kd7 Bc7 Rd5", "rg8 kf8 ng7 pf7", "c7d6"], // Bd6#
    ["Bb7 Kh6 Pd6 Nc5", "rg8 kf8 ne8 pf7", "c5d7"], // Nd7#
    ["Pc6 Kb6 Nc5 Ra4", "rb8 ka8 pb7 na7", "a4a7"], // Rxa7#
    ["Be7 Ne5 Pc2 Kb2", "pb5 pa5 ka4 bb3", "c2b3"], // cxb3#
    ["Kf6 Be5 Rf4", "kh8 ph7", "f6f7"], // Kf7#
  ].map(([white, black, move]) => ({
    type: "chess-mate1",
    prompt: "白方一步將死！點選白方棋子，再點目標格子移動",
    pieces: [white, black].flatMap((side, index) =>
      side.split(" ").map(token => ({
        square: token.slice(1),
        piece: token[0].toLowerCase(),
        color: index === 0 ? "w" : "b"
      }))
    ),
    solution: { from: move.slice(0, 2), to: move.slice(2) }
  })),

  news: [{ prompt: "2026 熱門話題｜選出正確敘述", size: 4, bank: "news" }],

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
// 之後要調整關卡數量、順序，或是把 identify 加進來，改這個陣列就好。
//
// 注意：identify 分類要等 IMAGE_POOLS 裡有足夠的圖片檔名之後再加進來，
// 不然畫面上的格子會不夠、或是重複同一張圖
const LEVEL_PLAN = ["digits", "knowledge", "knowledge", "sheep", "logic", "memory", "news", "lamb", "chess", "lightsout", "minesweeper"];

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
