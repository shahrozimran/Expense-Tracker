# 💰 ExpenseTrack — Personal Finance Tracker

A **mobile-first personal expense tracker** built with React + Vite and packaged as a native Android APK via Capacitor. All data is stored in **Google Sheets**, powered by a Google Apps Script web-app backend — no server, no database, no monthly bill.

---

## ✨ Features

| Area | Details |
|---|---|
| **Dashboard** | Live spending overview, weekly budget ring, recent expenses |
| **Expenses** | Add, edit & delete expenses with category, payment method, date |
| **Reports** | Monthly/yearly charts — spending by category, day-by-day trend |
| **Categories** | Fully customisable categories with icons and colours |
| **Settings** | Weekly budget limit + alert threshold, display currency |
| **Auth** | Simple credential login (env-var based, no backend needed) |
| **Offline-first feel** | Zustand store caches data; syncs on demand via Sync button |
| **Android APK** | Built with Capacitor — runs as a real native app |

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 19 + Vite 8 |
| Routing | React Router v7 |
| State Management | Zustand |
| Forms & Validation | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Date Utilities | date-fns |
| Native Android | Capacitor 8 |
| Backend / Database | Google Apps Script + Google Sheets |
| Styling | Vanilla CSS (custom design system) |

---

## 📁 Project Structure

```
expense-tracker/
├── android/                  # Capacitor Android project (Android Studio)
│   ├── app/                  # Android app module
│   ├── build.gradle
│   └── ...
├── apps-script/
│   └── Code.gs               # Google Apps Script backend (paste into Apps Script editor)
├── public/                   # Static assets
├── src/
│   ├── api/
│   │   └── sheetsApi.js      # All API calls to the Apps Script web app
│   ├── components/
│   │   ├── charts/           # Recharts chart components
│   │   ├── layout/           # Sidebar, Header, Layout wrapper
│   │   └── ui/               # Modal, Toast, shared UI
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Expenses.jsx
│   │   ├── Reports.jsx
│   │   ├── Categories.jsx
│   │   ├── Settings.jsx
│   │   └── Login.jsx
│   ├── store/
│   │   ├── authStore.js      # Login / logout state (Zustand)
│   │   ├── expenseStore.js   # Expenses, categories, toast state
│   │   └── settingsStore.js  # Currency, budget settings (persisted to localStorage)
│   ├── utils/
│   │   └── formatters.js     # Date helpers, currency formatters, week key
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css             # Full design-system CSS
├── .env                      # ⛔ NEVER commit — your real secrets go here
├── .env.example              # ✅ Commit this — a safe template for other devs
├── capacitor.config.json
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started (Web / Local Dev)

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- A Google account (for Sheets + Apps Script)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/expense-tracker.git
cd expense-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the Google Sheets backend

#### a. Create a new Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a blank spreadsheet.
2. Name it anything you like (e.g. `ExpenseTracker`).
3. Note the **Spreadsheet ID** from the URL:
   `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`

#### b. Add the Apps Script

1. In your Google Sheet, click **Extensions → Apps Script**.
2. Delete any existing code in the editor.
3. Copy the entire contents of [`apps-script/Code.gs`](./apps-script/Code.gs) and paste it in.
4. Click **Save** (💾 icon).

#### c. Deploy as a Web App

1. Click **Deploy → New deployment**.
2. Click the ⚙️ gear icon next to "Select type" → choose **Web app**.
3. Fill in:
   - **Description**: `ExpenseTracker API v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Click **Deploy**.
5. Copy the **Web app URL** — it looks like:
   ```
   https://script.google.com/macros/s/AKfycb.../exec
   ```
   > **⚠️ Keep this URL private** — anyone with it can read/write your sheet data.

### 4. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```dotenv
# Your Apps Script deployment URL (from step 3c above)
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec

# Login credentials for the app
VITE_AUTH_USERNAME=admin
VITE_AUTH_PASSWORD=your_strong_password_here
```

> **🔒 Security note**: `.env` is already listed in `.gitignore`. Never remove it from there or commit that file.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Log in with the credentials you set in `.env`.

---

## 📱 Android Build (Capacitor)

### Prerequisites

- [Android Studio](https://developer.android.com/studio) (latest stable)
- Android SDK installed (via Android Studio → SDK Manager)
- JDK 17+ (bundled with Android Studio)
- `ANDROID_HOME` environment variable set, or use Android Studio's built-in Gradle

### 1. Build the web app

```bash
npm run build
```

This outputs the production bundle to `dist/`.

### 2. Sync web assets to Android

```bash
npx cap sync android
```

This copies `dist/` into `android/app/src/main/assets/public/` and updates native plugins.

### 3. Open in Android Studio

```bash
npx cap open android
```

Android Studio will open the `android/` folder as a project.

### 4. Build / Run the APK

- **Run on a device or emulator**: Click ▶ **Run** in Android Studio.
- **Build a debug APK**: `Build → Build Bundle(s) / APK(s) → Build APK(s)`
  - Output: `android/app/build/outputs/apk/debug/app-debug.apk`
- **Build a release APK**: Requires a signing keystore — see [Android docs](https://developer.android.com/studio/publish/app-signing).

### App ID & Name

Defined in [`capacitor.config.json`](./capacitor.config.json):

```json
{
  "appId": "com.expensetracker.app",
  "appName": "ExpenseTracker",
  "webDir": "dist"
}
```

Change `appId` before publishing to the Play Store to match your own package name.

---

## 🔐 Security Checklist (Before Every Push)

| Check | Status |
|---|---|
| `.env` is in `.gitignore` | ✅ |
| No secrets hardcoded in `src/` | ✅ (fixed — no fallback credentials in bundle) |
| `android/local.properties` is in `android/.gitignore` | ✅ |
| `.env.example` uses placeholder values only | ✅ |
| Apps Script URL is only in `.env`, not in source files | ✅ |

> **⚠️ Important**: Your `.env` file contains the real Apps Script URL and login password. These are **never committed** because `.env` is in `.gitignore`. Other people setting up this project should copy `.env.example` → `.env` and fill in their own values.

---

## 🌍 Deploying the Web App (Optional)

If you want to host the web version (e.g. on Vercel, Netlify):

### Vercel

1. Import the repo on [vercel.com](https://vercel.com).
2. Go to **Project Settings → Environment Variables** and add:
   - `VITE_APPS_SCRIPT_URL` → your Apps Script URL
   - `VITE_AUTH_USERNAME` → your login username
   - `VITE_AUTH_PASSWORD` → your login password
3. Deploy. Vercel injects env vars at build time via Vite.

### Netlify

1. Link the repo in Netlify.
2. Go to **Site settings → Environment variables** and add the same three variables above.
3. Set **Build command**: `npm run build`
4. Set **Publish directory**: `dist`

---

## 🗂️ Google Sheets Data Structure

The Apps Script automatically creates and initialises these sheets on first run:

### `Expenses` sheet

| Column | Type | Notes |
|---|---|---|
| ID | UUID string | Auto-generated |
| Date | yyyy-MM-dd | |
| Day | String | e.g. Monday |
| Amount | Number | |
| Category | String | |
| Description | String | Optional |
| Payment Method | String | Cash, Card, etc. |
| Created At | ISO timestamp | |

### `Categories` sheet

| Column | Type |
|---|---|
| Name | String |
| Icon | Emoji |
| Color | Hex color |

### `Budgets` sheet

| Column | Type | Notes |
|---|---|---|
| Week | String | e.g. `2026-W23` |
| Budget | Number | Amount in your currency |
| Note | String | Optional |

---

## 📜 Available Scripts

```bash
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run build      # Production build → dist/
npm run preview    # Preview the production build locally
npm run lint       # Run ESLint
npx cap sync       # Sync web assets to native platforms
npx cap open android  # Open Android project in Android Studio
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push the branch: `git push origin feat/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT — free to use, modify, and distribute.

---

> Built with ❤️ using React, Vite, Capacitor, and Google Apps Script.
