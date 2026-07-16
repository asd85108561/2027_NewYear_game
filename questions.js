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
  logic: [
    {
      // 2x2 自我指涉邏輯題：每格都是一句關於「哪些格子是對的」的敘述，
      // 玩家要靠推理找出唯一一組「敘述內容跟自己是否被選中互相吻合」的組合
      //
      // 注意：這題的敘述用了「左邊」「上面」這種依賴畫面位置的說法，
      // 所以特別標記 shuffle: false，讓這一題的選項位置固定、不會被隨機打亂
      prompt: "請找出所有「說的是真話」的方格",
      size: 2,
      shuffle: false,
      options: [
        { type: "statement", value: "右下角的方格也要被選取。", correct: true },   // 左上
        { type: "statement", value: "左邊的方格說的是假話。",   correct: false },  // 右上
        { type: "statement", value: "上面的方格沒有被選取。",   correct: false },  // 左下
        { type: "statement", value: "這一輪剛好有兩格是正確的。", correct: true }  // 右下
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

  // ---------- 溫和時事 ----------
  // 先留空，年底會請 Claude 重新搜尋當年度資訊再補上一批
  news: [],

  // ---------- 踩地雷關卡設定 ----------
  minesweeper: [
    { type: "minesweeper", prompt: "小心地雷！翻開所有安全的方格", size: 5, mineCount: 4 },
    { type: "minesweeper", prompt: "小心地雷！翻開所有安全的方格", size: 4, mineCount: 3 }
  ]
};

// 這一輪遊戲要出的關卡分類順序，程式會照這個順序、每個分類隨機抽一題。
// 之後要調整關卡數量、順序，或是把 news 加進來，改這個陣列就好。
const LEVEL_PLAN = ["knowledge", "logic", "idiom", "minesweeper"];

// 通關後獎勵畫面的文字，之後想改獎品直接改這裡就好
const PRIZE_TEXT = "中獎了，獲得紅包一包";
