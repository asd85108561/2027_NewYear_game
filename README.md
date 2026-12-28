# 新年刮刮樂 - 過年闖關小遊戲

一個純前端、可直接部署在 GitHub Pages 上的小遊戲。玩法模仿「我不是機器人」驗證畫面，
玩家需要通過幾關九宮格挑戰，全部答對後顯示中獎畫面，截圖給主辦人即可領獎。

## 專案結構

```
cny-game/
├── index.html        首頁 + 三個遊戲畫面（HTML 結構）
├── style.css          所有樣式
├── script.js          主流程（畫面切換、隨機抽題、驗證動畫、刮刮樂互動）
├── questions.js        關卡設定與一般題庫
├── bank.js             羊年小知識與台灣時事
├── assets/             首關照片切片
├── SOURCES.md          照片授權與逐題來源
├── random-utils.js     共用亂數工具（種子亂數、洗牌、隨機抽一個）
├── games/
│   ├── family-games.js      紅包記憶配對與迷途羔羊
│   ├── select-game.js       玩法：多選正確方格
│   ├── minesweeper-game.js  玩法：踩地雷
│   ├── lights-out-game.js   玩法：熄燈禁區
│   └── chess-game.js        玩法：西洋棋一步將死（可點棋子移動）
└── README.md
```

## 家庭遊戲

- 紅包記憶配對會先展示 16 張牌 3 秒。翻錯會重新蓋回，不扣分也不限次數。
- 迷途羔羊有 12 種 4×4 版面。點相鄰綠格移動，吃完兩叢草再回家。可以回頭，不限步數。點「提示一步」會標出通往最近目標的下一格。

## 題目怎麼運作（題庫 + 隨機抽題）

前兩關從三張照片抽出不同的兩張，保留九格位置。照片授權、格號和新聞參考資料見 [SOURCES.md](SOURCES.md)。

羊年與時事敘述由 `bank.js` 管理。羊年從 15 個主題抽 9 個，其中 10 個主題可隨機改用反面敘述。時事從 12 個月共 60 則抽 16 則，整個題庫有 30 則顯示錯誤版本。兩關都保證出現正反選項，並顯示應選格數和已選格數。時事以台灣熱門話題為主，月份只供編輯查找。

玩家每次按下「我不是機器人」的驗證框，遊戲就會：

1. 用當下時間當種子產生一組亂數
2. 照 `LEVEL_PLAN` 指定的分類順序，每個分類隨機抽一題出來
3. 把抽到的題目選項位置打散（`shuffle: false` 的題目除外，通常是敘述依賴畫面位置的邏輯題）

所以同一個人玩兩次，關卡類型的順序一樣（照 `LEVEL_PLAN`），但實際題目內容跟選項排列會不一樣。

想調整關卡數量或分類順序：改 `questions.js` 最下面的 `LEVEL_PLAN` 陣列即可，例如：

```js
const LEVEL_PLAN = ["knowledge", "knowledge", "sheep", "logic", "memory", "news", "lamb", "chess", "lightsout", "minesweeper"];
```

### 想加圖片辨識題（例如山羊題）怎麼做？

1. 把圖片放進 `assets/images/goat/correct/`（正確答案）跟 `assets/images/goat/wrong/`（干擾選項）
2. 打開 `questions.js`，把檔名貼進 `IMAGE_POOLS.goat.correct` 跟 `IMAGE_POOLS.goat.wrong` 陣列（每張圖一行，取消註解範例那樣的寫法）
3. 建議 `correct` 至少放 3~5 張、`wrong` 至少放 6~10 張，這樣重複玩才不會每次都看到一樣的照片
4. 準備好之後，把 `"identify"` 加進 `LEVEL_PLAN` 陣列就會開始出現這一關

### 之後想加新玩法（例如拼圖、連連看）怎麼做？

1. 在 `games/` 資料夾新增一個檔案，例如 `games/puzzle-game.js`
2. 照 `games/select-game.js` 開頭的註解，實作 `window.GAMES.puzzle = { start(question, ctx) {...} }` 這個介面
3. 在 `index.html` 的 `<script>` 區塊，跟其他玩法模組一樣加一行 `<script src="games/puzzle-game.js"></script>`（放在 `script.js` 之前）
4. 在 `questions.js` 裡新增一關，設定 `type: "puzzle"`

不用改到 `script.js` 主流程，也不會影響到其他玩法。

## 如何在本機測試（用 VS Code）

1. 用 VS Code 打開這個資料夾（檔案 -> 開啟資料夾）
2. 安裝 VS Code 的擴充套件 **Live Server**（在左側擴充套件圖示搜尋 "Live Server" 安裝）
3. 在 `index.html` 上按右鍵，選擇 **Open with Live Server**
4. 瀏覽器會自動打開，之後你改任何檔案存檔，畫面會自動重新整理

## 如何發布到 GitHub Pages（第一次操作，完整步驟）

### 第 1 步：建立 GitHub 帳號與新的 Repository

1. 前往 [github.com](https://github.com) 註冊或登入帳號
2. 右上角點「+」→「New repository」
3. Repository name 建議取例如 `cny-game`
4. 選擇 **Public**（GitHub Pages 免費版需要 Public repo，除非你有付費方案）
5. 不要勾選 "Add a README file"（我們已經有自己的檔案了）
6. 點選 **Create repository**

### 第 2 步：把本機專案傳到 GitHub

在 VS Code 裡打開這個資料夾的終端機（選單「終端機」→「新增終端機」），依序輸入以下指令：

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/你的帳號/cny-game.git
git push -u origin main
```

> 如果你的電腦還沒裝過 git，先到 [git-scm.com](https://git-scm.com) 下載安裝。
> 第一次 push 時會要求你登入 GitHub 帳號授權，照畫面指示操作即可。

### 第 3 步：開啟 GitHub Pages 功能

1. 打開你剛剛建立的 repository 網頁（`github.com/你的帳號/cny-game`）
2. 點選上方選單的 **Settings**
3. 左側選單找到 **Pages**
4. 在 "Build and deployment" 底下的 **Branch**，選擇 `main`，資料夾選 `/ (root)`
5. 點 **Save**
6. 等 1~2 分鐘，重新整理這個頁面，畫面上方會出現一個網址，
   格式類似：`https://你的帳號.github.io/cny-game/`

這個網址就是可以傳給家人的遊戲連結。

### 之後要更新內容（改題目、改文字）怎麼做？

1. 在 VS Code 修改檔案（例如 `questions.js` 改題目）
2. 存檔後在終端機輸入：

```bash
git add .
git commit -m "更新題目"
git push
```

3. GitHub Pages 會自動在 1 分鐘內更新網站內容，不需要重新設定

## 之後可以怎麼延伸

- 把題目從 3 題擴充到 5~10 題：直接照 `questions.js` 現有格式往下加即可
- 每一關可以用 `type` 欄位切換玩法：`"select"`（預設，多選正確方格）或 `"minesweeper"`（踩地雷，點格子翻開、踩到雷重來這一關、翻開所有安全格子就過關）
- 每一關可以用 `size` 欄位控制格數：3（3x3）、4（4x4）、5（5x5），多選題玩法的 `options` 數量要等於 `size * size`；踩地雷玩法則另外用 `mineCount` 決定地雷數量
- 想放真實圖片：把圖片放進 `assets/images/` 資料夾，題目裡的 `type` 改成 `"image"`，
  `value` 填圖片路徑（例如 `assets/images/q1.png`）
- 想改配色：主要顏色都在 `style.css` 最上面幾行（例如 `#7a1518` 是背景紅色、
  `#ffb703` 是首頁按鈕金色）
