# 出走一下
免登入台灣微旅行推薦網站。靜態 HTML/CSS/JS：以地理距離、時間預算、交通方式、情緒標籤與收藏回饋排序，結果搭配景點周邊餐飲搜尋。
## 資料來源
交通部觀光署各縣市資訊索引：https://www.taiwan.net.tw/m1.aspx?sNo=0001016
景點開放資料：https://data.gov.tw/dataset/7777
餐飲開放資料：https://data.gov.tw/dataset/7779
來源頁有下載連結、同步嘗試及本機 JSON/ZIP 匯入功能。精選種子資料非即時官方全量資料。官方 ZIP 同步需要來源伺服器允許跨來源下載。評分只顯示已查詢的少數快照；其他由 Google Maps 外連查詢。照片來源與授權標示見 dist/credits.js。
## 執行
從 dist/ 靜態提供網站，無需 npm 安裝。node verify.cjs 檢查渲染、排序、匯入資料等純邏輯。

## GitHub 共編

這份快照來自「出走一下」Sites 第 7 版，原始提交為 `ea187f12687fb69a03e455343d178d593fcbb0b7`。請保留 dist 目錄結構，網站可直接執行，不需建置。

1. 在 GitHub 建立空白儲存庫。解壓縮後，將 dist、README.md、verify.cjs 放在儲存庫根目錄。請用 GitHub Desktop 或 Git 一次提交全部檔案，避免漏掉照片。
2. 在儲存庫設定的 Collaborators 邀請成員。每位成員可建立分支，修改後送出 Pull Request，交由同伴檢查再合併。
3. GitHub 上的變更不會自動更新原本的 Sites 網站。本包未包含原站的部署設定、帳號憑證或使用者瀏覽器內的收藏。

## 本機預覽及檢查

在含有本文件的目錄執行以下指令，然後開啟 http://localhost:8000/ 。按 Ctrl+C 停止。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Windows 可將 python3 換成 py。在專案根目錄執行 `node verify.cjs` 進行邏輯檢查。本次匯出使用 Node.js 24 驗證。

## 檔案分工

- dist/index.html、style.css 管理頁面骨架及版面。
- dist/app.js、preferences.js、trip.js 管理操作、偏好、推薦與時間估算。
- dist/data.js、local.js 包含景點、地標及餐飲資料。
- dist/photos/、photos.js、credits.js 管理實景照片與來源。部分圖片及查詢功能依賴外部網站，需連線使用。共編時請保留原作者、來源與各自授權資訊。
