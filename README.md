# 香港 3 天 2 夜行程

靜態網頁，可直接部署到 GitHub Pages。

## 編輯行程

在 `data.js` 編輯行程與清單。

- 用 `food` 指定美食清單中的店名。
- 用 `place` 指定地圖搜尋地點。
- 用 `ride` 記錄車程、船程或步行時間。
- 用 `gap` 記錄班距。
- 用 `total` 記錄含步行和候車的整段預留時間。

## 預覽與離線測試

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

1. 用瀏覽器開啟 http://localhost:8000/。
2. 等頁尾顯示「行程可離線瀏覽」。
3. 離線後重新整理，切換日期並勾選清單。

直接開啟 `index.html` 也能看行程。離線快取需要本機伺服器或 HTTPS。
新增頁面必要檔案時，請同步更新 `sw.js` 的 `files`。

## 發布到 GitHub Pages

1. 推送到 GitHub repo 的 `main` 分支
2. Repo → Settings → Pages → Source 選 `Deploy from a branch`，分支 `main`、資料夾 `/ (root)`
3. 網址：`https://<帳號>.github.io/<repo 名稱>/`

## ⚠️ 隱私

這個頁面是**公開**的。請勿在 `data.js` 或任何會 commit 的檔案中填入：
護照號碼、訂位代碼、確認信內容、電話、Email、付款資訊、飯店房號、同行者全名等。

私人資料請放在 `private/` 資料夾（已列入 `.gitignore`）。
