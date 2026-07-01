# LOC — Life Organized Closer

<div align="center">

[![License: MIT](https://img.shields.io/github/license/s123104/loc?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

**極簡生活整理 PWA** — 習慣追蹤、目標規劃、符文趨勢與每日語錄

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fs123104%2Floc)

</div>

資料以瀏覽器 `localStorage` 持久化（依使用者 email 命名空間隔離）。

> 登入／註冊為 MVP 演示（本地驗證，無後端 API）。正式版需實作身份驗證 API、密碼雜湊與 Session／JWT。

## 功能

- **首頁儀表板** — 今日任務、生活平衡、每日語錄
- **習慣追蹤** — 連續天數與週期紀錄
- **目標規劃** — 年度目標進度與分類
- **符文趨勢** — 生活維度視覺化
- **PWA** — 離線快取、可安裝至主畫面

## 需求

- Node.js 18+

## 部署至 Vercel

本專案為 **Vite 靜態 SPA + PWA**，無需 Express 後端即可在 Vercel 上運行。根目錄已包含 `vercel.json`（SPA 路由、PWA 快取標頭）。

### 方式一：一鍵部署（推薦）

1. 點擊 README 頂部 **Deploy with Vercel** 按鈕
2. 使用 GitHub 登入並授權 Vercel 存取 `s123104/loc`
3. 確認設定後按 **Deploy**（無需額外環境變數）

部署完成後 Vercel 會提供 `*.vercel.app` 網址，並自動提供 **HTTPS**（PWA 安裝必要條件）。

### 方式二：從 Dashboard 匯入

1. 前往 [vercel.com/new](https://vercel.com/new)
2. 選 **Import Git Repository** → 選 `s123104/loc`
3. Vercel 會自動偵測為 **Vite** 專案，使用以下設定：

| 設定 | 值 |
|------|-----|
| Framework Preset | Vite |
| Build Command | `vite build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

4. 按 **Deploy**，約 1–2 分鐘後即可上線

### 後續更新

推送到 `main` 分支後，Vercel 會自動重新部署：

```bash
git push origin main
```

### Vercel CLI（選用）

```bash
npm i -g vercel
cd loc
vercel          # 首次部署（連結 GitHub repo）
vercel --prod   # 部署至 production
```

> **自架伺服器**：若需使用 Express 本機／區網伺服器，請執行 `npm run build:all && npm start`（見下方指令表）。

## 快速開始（本地開發）

```bash
git clone https://github.com/s123104/loc.git
cd loc
npm install
npm run dev
```

終端機會印出：

```text
Local:   http://localhost:3000
Network: http://192.168.x.x:3000  ← 手機同 Wi‑Fi 測試
```

## 指令

| 指令 | 說明 |
|------|------|
| `npm run dev` | 開發模式（Express + Vite + PWA），監聽 `0.0.0.0` |
| `npm run build` | 建置前端靜態資源（Vercel 使用此指令） |
| `npm run build:all` | 建置前端 + Express production server |
| `npm start` | 執行 Express server（需先 `build:all`） |
| `npm run preview` | 建置後以 Express production 模式預覽 |
| `npm run clean` | 清除 `dist/` 與 `dev-dist/` |
| `npm run lint` | TypeScript 型別檢查 |

## 手機區域網路測試

1. 電腦與手機連同一 Wi‑Fi
2. 執行 `npm run dev`，使用終端機顯示的 **Network** URL
3. 開發模式已啟用 PWA service worker（`devOptions.enabled`）
4. iOS Safari：分享 →「加入主畫面」；Android Chrome：選單 →「安裝應用程式」

> **Vercel 部署後**：直接使用 HTTPS 網址，手機可正常「加入主畫面」，無需區網設定。

### HTTPS 與 Service Worker

行動裝置上 **Service Worker 與 PWA 安裝通常需要 HTTPS**（`localhost` 除外）。Vercel 部署自動提供 HTTPS。本地開發若需 HTTPS，可使用 ngrok 或 Cloudflare Tunnel。

### WSL2 連線提示

若手機無法連線至 WSL2 內的 dev server：

1. 確認 Windows 防火牆放行 port（預設 `3000`）
2. 在 **以系統管理員身分** 的 PowerShell 設定 portproxy，將 Windows 主機 IP 轉發至 WSL2 IP：

```powershell
# 查 WSL2 IP（在 WSL 內）：ip addr show eth0
netsh interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=3000 connectaddress=<WSL_IP> connectport=3000
```

3. 手機使用 Windows 主機的 **192.168.x.x** IP（非 WSL 內部 IP）
4. 可設定 `LAN_IP=192.168.x.x npm run dev` 強制終端機顯示正確 Network URL

## PWA

- Manifest 與 Service Worker 由 `vite-plugin-pwa` 產生
- 圖示：`public/icons/icon.svg`、`icon-192.png`、`icon-512.png`、`apple-touch-icon.png`
- 離線快取：JS / CSS / HTML / 靜態資源
- 更新策略：`autoUpdate`（新版本背景更新）
- Vercel：`vercel.json` 設定 `sw.js` / `manifest.webmanifest` 不快取，確保 PWA 更新

## 環境變數

| 變數 | 預設 | 說明 |
|------|------|------|
| `PORT` | `3000` | 本地 Express HTTP 埠 |
| `LAN_IP` | — | 覆寫終端機顯示的區域網路 IP |
| `NODE_ENV` | — | 設為 `production` 時 Express 改為靜態檔服務 |

Vercel 部署無需設定環境變數。

## 專案結構

```text
loc/
├── public/icons/       PWA 圖示
├── server/             LAN 位址偵測（本地 dev 用）
├── server.ts           Express + Vite middleware（本地 dev / 自架用）
├── vercel.json         Vercel 部署設定（SPA + PWA headers）
├── src/
│   ├── components/     UI 元件（含 auth/ 登入流程）
│   ├── hooks/          useUserLocalStorage、useClickOutside
│   ├── lib/            authSession、storageKeys
│   └── data/           靜態資料（語錄等）
├── LICENSE             MIT
└── vite.config.ts      Vite + PWA 設定
```

## 授權

[MIT License](LICENSE) © 2026 s123104
