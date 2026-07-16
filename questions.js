// ============================================
// 題目資料設定檔
// 之後要改題目、加題目、換獎品文字，都只要改這個檔案
// ============================================

// 每一格選項支援三種 type：
//   "emoji" -> value 放 emoji 符號，label 放中文說明
//   "text"  -> value 放純文字
//   "image" -> value 放圖片路徑（放在 assets/images/ 底下），label 放替代文字
//
// type 欄位控制這一關的玩法（可省略，預設 "select"）：
//   type: "select"      -> 一般驗證題玩法，九宮格多選正確方格
//   type: "minesweeper" -> 踩地雷玩法，點格子翻開，翻到地雷會重來這一關，
//                           把所有安全的格子都翻開就過關
//                           需要搭配 mineCount 欄位（地雷數量）
//
// size 欄位控制方格大小（可省略，預設 3 = 3x3 九宮格）：
//   size: 3 -> 9 個選項（3x3）
//   size: 4 -> 16 個選項（4x4）
//   size: 5 -> 25 個選項（5x5）
// 注意 options 陣列的長度一定要等於 size * size，否則格子會排列不整齊
//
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
  },
  {
    // 示範：4x4（16 格）題目，玩法完全一樣，只是格子變多
    id: 4,
    prompt: "請選出所有「偶數」的方格",
    size: 4,
    options: [
      { type: "text", value: "1",  correct: false },
      { type: "text", value: "2",  correct: true },
      { type: "text", value: "3",  correct: false },
      { type: "text", value: "4",  correct: true },
      { type: "text", value: "5",  correct: false },
      { type: "text", value: "6",  correct: true },
      { type: "text", value: "7",  correct: false },
      { type: "text", value: "8",  correct: true },
      { type: "text", value: "9",  correct: false },
      { type: "text", value: "10", correct: true },
      { type: "text", value: "11", correct: false },
      { type: "text", value: "12", correct: true },
      { type: "text", value: "13", correct: false },
      { type: "text", value: "14", correct: true },
      { type: "text", value: "15", correct: false },
      { type: "text", value: "16", correct: true }
    ]
  }
  // 你可以繼續照這個格式往下加到 5~10 題，size 想用 3/4/5 都可以混搭
  ,
  {
    // 示範：踩地雷玩法，5x5 共 25 格，裡面藏了 4 顆地雷
    id: 5,
    type: "minesweeper",
    prompt: "小心地雷！翻開所有安全的方格",
    size: 5,
    mineCount: 4
  }
];

// 通關後獎勵畫面的文字，之後想改獎品直接改這裡就好
const PRIZE_TEXT = "中獎了，獲得紅包一包";
