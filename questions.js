// ============================================
// 題目資料設定檔
// 之後要改題目、加題目、換獎品文字，都只要改這個檔案
// ============================================

// 每一格選項支援三種 type：
//   "emoji" -> value 放 emoji 符號，label 放中文說明
//   "text"  -> value 放純文字
//   "image" -> value 放圖片路徑（放在 assets/images/ 底下），label 放替代文字
//
// 每一題需要恰好 9 個選項（3x3 九宮格），
// correct: true 的格子就是玩家必須全部選中才算過關的格子

const QUESTIONS = [
  {
    id: 1,
    prompt: "請選出所有「屬於水果」的方格",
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
  },
  {
    id: 2,
    prompt: "請選出所有「新年應景物品」的方格",
    options: [
      { type: "emoji", value: "🧧", label: "紅包", correct: true },
      { type: "emoji", value: "🎆", label: "煙火", correct: true },
      { type: "text",  value: "電腦",              correct: false },
      { type: "emoji", value: "🏮", label: "燈籠", correct: true },
      { type: "text",  value: "雨傘",              correct: false },
      { type: "emoji", value: "🐉", label: "龍",   correct: true },
      { type: "text",  value: "冰箱",              correct: false },
      { type: "emoji", value: "🥟", label: "水餃", correct: true },
      { type: "text",  value: "眼鏡",              correct: false }
    ]
  },
  {
    id: 3,
    prompt: "請選出所有「動物」的方格",
    options: [
      { type: "emoji", value: "🐍", label: "蛇",   correct: true },
      { type: "text",  value: "椅子",              correct: false },
      { type: "emoji", value: "🐮", label: "牛",   correct: true },
      { type: "emoji", value: "🚲", label: "腳踏車", correct: false },
      { type: "emoji", value: "🐯", label: "虎",   correct: true },
      { type: "text",  value: "手機",              correct: false },
      { type: "emoji", value: "🐰", label: "兔",   correct: true },
      { type: "text",  value: "書本",              correct: false },
      { type: "emoji", value: "🐷", label: "豬",   correct: true }
    ]
  }
  // 你可以繼續照這個格式往下加到 5~10 題
];

// 通關後獎勵畫面的文字，之後想改獎品直接改這裡就好
const PRIZE_TEXT = "中獎了，獲得紅包一包";
