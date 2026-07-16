// ============================================
// 共用亂數工具
// ============================================
// 用「種子」產生亂數，同一個種子每次都會得到同一組隨機結果。
// 我們會拿玩家打開驗證畫面當下的時間戳記當種子，
// 這樣每次遊玩都會有新的隨機結果，但同一輪遊戲內的隨機性是固定、可預期的。

// mulberry32：簡單快速的種子亂數演算法
// 用法跟 Math.random() 一樣，回傳 0 (含) ~ 1 (不含) 之間的亂數
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function () {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 洗牌（Fisher-Yates），不會修改傳入的原始陣列，回傳一個新陣列
function shuffleArray(array, rng) {
  const result = array.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 從陣列中隨機挑一個元素
function pickRandom(array, rng) {
  return array[Math.floor(rng() * array.length)];
}
