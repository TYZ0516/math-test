# 數學地下城・前測

學生用手機作答、老師用後台即時看進度並檢討的數學前測系統。
共 5 間房、15 題，以闖關（打怪、收集金幣）的方式進行。資料存在 Firebase Realtime Database。

## 網址

| 用途 | 網址 |
|---|---|
| 學生作答頁 | https://tyz0516.github.io/math-test/ |
| **老師後台** | **https://tyz0516.github.io/math-test/admin.html** |

> 網站由 GitHub Pages 從 `main` 分支發布。推送到 `main` 後約 1–2 分鐘更新，瀏覽器請按 **Ctrl + F5** 強制重新整理。
> 老師後台需要用安全規則裡設定的 Google 帳號登入。

## 檔案說明

| 檔案 | 用途 |
|---|---|
| `index.html` | 學生作答頁（進場、等待、作答、結束畫面） |
| `admin.html` | 老師後台（即時進度、題目分析、檢討模式、白板） |
| `questions.js` | 題庫、房間、評量項目 |
| `config.js` | Firebase 連線設定、測驗代號、測驗時間 |
| `mock.js` | 示範模式（沒有 Firebase 時，資料存在本機瀏覽器） |

## 上課流程

1. 學生打開學生作答頁，輸入 **5 碼班級座號** 和姓名進場，畫面停在「準備中」。
2. 老師在後台按 **▶ 開始測驗**，所有學生同時開始倒數。
3. 學生作答；老師在「即時進度」看每個人的狀況。需要時可按 **＋5 分鐘**。
4. 時間到會自動收卷，或老師按 **■ 結束收卷**。
5. 到「題目分析」看各項目與各題答對率，再進「檢討模式」逐題講解。
6. 按 **匯出 CSV** 保存成績。

## 學生端

- **班級座號**：5 碼＝年級 1 碼＋班級 2 碼＋座號 2 碼。例如 `10113` 是 1 年 1 班 13 號、`70905` 是 7 年 9 班 5 號。
- 每題 **只能作答一次**，選項順序每個學生不同（依學生與題號打亂）。
- 三顆按鈕：
  - **暫時跳過**：這題排到最後，其他題全部做完一輪後再出現（只剩最後一題時不能跳過）。
  - **不會**：按一下變成「確定不會？」，3 秒內再按一次才送出，直接回報「不會」給老師。
  - **確定出招**：送出選好的答案。
- 答對得金幣：一般房 10 枚，魔王房 20 枚。

## 老師後台

### 即時進度
- 綠色 ✓＝答對
- 紅色字母＝選了錯誤選項（字母對照「題目分析」裡的 B／C／D，是原題的選項，不是學生手機上的順序）
- 紫色 ？＝學生按「不會」
- 藍框＝正在作答的題目
- 橘色標籤＝超過 3 分鐘沒有動作
- 「班級座號重複」標籤＝兩個人輸入同一個班級座號

### 題目分析
各評量項目的答對率，以及每題各選項（含「不會」）的人數與常見錯誤，由答對率低到高排列，點一下就進入該題的檢討。

### 檢討模式
- 上一題／下一題（鍵盤 ← →）、顯示答案（空白鍵），可依「答錯多的先」或「依題號」排序。
- **🖊 白板**：打開後只保留題目，其餘空白給老師計算、講解。
  - 工具：色筆、螢光筆、整筆擦、橡皮擦、直線、箭頭、圓形、方形
  - 顏色：黑、紅、藍、綠、紫、棕、橘、黃；粗細：細、中、粗
  - 復原／重做（Ctrl+Z／Ctrl+Y）、🗑 一鍵清除、收起（Esc）
  - 每題筆跡分開保存；重新整理頁面後清空，不會上傳，學生看不到。

### 其他按鈕
- **匯出 CSV**：每位學生每題的作答（✓、錯誤選項字母、「不會」）。
- **清空重來**：刪除這次測驗所有學生的作答紀錄（請先匯出 CSV）。

## 設定（`config.js`）

- `firebaseConfig`：Firebase 專案的網頁設定。網頁版 Firebase 的 apiKey 本來就會公開在網頁裡，資料安全靠下方的安全規則保護。
- `TEST_ID`：測驗代號。**每次新測驗換一個代號**（只能用英文、數字、`-`），資料就不會和前一次混在一起。
- `DURATION_MIN`：測驗時間（分鐘）。

### 示範模式
`firebaseConfig.apiKey` 留空時自動進入示範模式：資料存在這台電腦的瀏覽器裡。在同一台電腦開一個分頁打開 `admin.html`（按登入即可），再開其他分頁打開 `index.html` 模擬學生。

## Firebase 安全規則

在 Firebase 主控台 → Realtime Database → 規則，貼上後按「發布」。
把 `老師的Gmail` 換成老師登入後台用的 Google 帳號。

```json
{
  "rules": {
    "tests": {
      "$test": {
        ".read": "auth != null && auth.token.email == '老師的Gmail' && auth.token.email_verified == true",
        ".write": "auth != null && auth.token.email == '老師的Gmail' && auth.token.email_verified == true",
        "control": {
          ".read": "auth != null"
        },
        "students": {
          "$uid": {
            "profile": {
              ".read": "auth != null && auth.uid == $uid",
              ".write": "auth != null && auth.uid == $uid",
              ".validate": "newData.hasChildren(['seat', 'name']) && newData.child('seat').isNumber() && newData.child('seat').val() >= 10101 && newData.child('seat').val() <= 99999 && newData.child('name').isString() && newData.child('name').val().length <= 10"
            },
            "progress": {
              ".read": "auth != null && auth.uid == $uid",
              ".write": "auth != null && auth.uid == $uid"
            },
            "answers": {
              ".read": "auth != null && auth.uid == $uid",
              "$q": {
                ".write": "auth != null && auth.uid == $uid && !data.exists() && root.child('tests').child($test).child('control/status').val() == 'running'",
                ".validate": "newData.hasChildren(['c', 't']) && newData.child('c').isNumber() && newData.child('c').val() >= 0 && newData.child('c').val() <= 4"
              }
            }
          }
        }
      }
    }
  }
}
```

規則重點：
- 只有老師帳號能讀全部資料、開始／結束測驗、清空。
- 學生只能寫自己的資料；每題答案只能寫一次，而且只能在測驗進行中寫入。
- 班級座號限 10101～99999；答案代碼限 0～4。

## 資料格式

```
tests/{TEST_ID}/
  control:  { status: 'waiting' | 'running' | 'ended', startAt, durationMin }
  students/{uid}/
    profile:  { seat: 10113, name: '王', at }
    progress: { cur: 'q3', done: 5, finished: true, at }
    answers/{題號}: { c: 答案代碼, t: 時間 }
```

答案代碼 `c`：

| 代碼 | 意義 |
|---|---|
| 0 | 正解 |
| 1～3 | 錯誤選項（對應原題的 B、C、D） |
| 4 | 學生按「不會」 |

## 修改題目（`questions.js`）

每題格式：

```js
{ id: 'q1', room: 0, topic: '正負數',
  stem: '(−18) + 7 − (−25) − 9 + (−3) = ?',
  opts: ['2', '−48', '−2', '12'],      // opts[0] 一律是正解，學生畫面會自動打亂
  why: ['', '把 −(−25) 當成 −25', '計算過程正負號錯', '漏算其中一項'] }  // 各錯誤選項的常見錯誤
```

- `room`：0～4 對應 `ROOMS` 的 5 間房，4 是魔王房（答對 20 金幣）。
- `topic`：必須是 `TOPICS` 裡的其中一項，題目分析會依此統計。
- 分數、根號可用 `F(分子, 分母)`、`R(根號內)` 等輔助函式。
- 題數目前固定為 15 題；改題目後建議換一個新的 `TEST_ID`。
