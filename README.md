# Aegis Study - Secure Learning Portal

A high-fidelity, secure, and visually stunning Learning Portal built with pure modern Web APIs (HTML5, CSS3, and JavaScript). The application features dynamic canvas watermarking, tab-focus/visibility loss security blur, anti-copy keyboard interception, and visual bookmark ticks integrated directly onto a custom video player timeline.

---

## 🌟 Key Features

### 1. Immersive Video Player
- Custom-built HTML5 playback controls (Play, Pause, Volume, Duration slider, Speed select, and Fullscreen).
- Unified timeline progress tracking syncs with the database.

### 2. Multi-Tier Screenshot & Recording Protection
Since web browsers cannot block OS-level triggers directly, the portal implements a four-tiered security system:
- **Dynamic Bouncing Watermark:** A canvas-rendered floating watermark containing the active student's name, email, simulated IP, and current date/time bounces across the player viewport. This deters recording because any leak is instantly traceable.
- **Window Blur Security Lock:** When the browser tab loses focus or you switch applications (e.g. launching Snipping Tool or clicking another screen), the video pauses instantly, and a heavy blur filters the screen with a "Content Protected" warning.
- **Shortcut Interception:** Keyboard captures for `PrintScreen`, `Win+Shift+S`, macOS capture combos (`Cmd+Shift+3/4`), F12, developer inspection tool hotkeys, and `Ctrl+P` (Print) are intercepted and blocked.
- **Warning Screen Trigger:** When a violation is caught, a glassmorphic warning overlay pops up, a security incident log is recorded, and the clipboard is overwritten with a copyright protection notice.
- **Raw Media Pointer Shield:** A transparent mouse shield sits directly over the raw video tag, completely disabling right-clicks (inspect/download elements) and text/image dragging.

### 3. Integrated Video Timeline Bookmarks
- **Visual Tick Markers:** Save notes and bookmarks, and watch them appear as glowing indicators directly on the video player's seek bar.
- **Seek-on-Click:** Click any bookmark card in the side panel or hover and click a timeline tick to jump to that timestamp instantly.
- **Custom Notes:** Attach titles or notes to each bookmark to log key lessons.
- **CRUD Operations:** Edit bookmark descriptions or delete them as needed.

### 4. Interactive Learning Dashboard & Analytics
- **Authentication system:** Log in to customize the security watermark.
- **Continue Watching:** Tracks lessons in progress, showing a visual progress percentage, and clicking resumes from where you left off.
- **Category Explorer:** Search bar filters lessons, and explorer tabs categorize courses.
- **Aegis Security Ledger:** Audit log listed on the Student Analytics page details every blocked screenshot attempt, blur event, and key intercept, serving as proof of active security.

---

## 🛠️ Project Structure
```text
GVCC ASSIGNMENT/
├── css/
│   └── styles.css      # Core styles, glassmorphism layout, and theme vars
├── js/
│   ├── data.js         # Video lessons and course metadata
│   ├── auth.js         # Local user registrations, simulated IP, & profiles
│   ├── player.js       # Video engine controls, canvas watermarks & blur triggers
│   └── app.js          # Global app controller, bookmark CRUD, and hotkey block
├── index.html          # Main application skeleton structure
└── README.md           # Documentation guide
```

---

## 🚀 Setup Instructions

This application is built with **zero external dependencies** and does not require running complex package servers (`npm install`, `node.js`, etc.) to run locally. This guarantees absolute setup success.

### Option A: Direct Local Opening (Recommended)
1. Navigate to the root directory `GVCC ASSIGNMENT/`.
2. Double-click `index.html` to open the application directly in any browser (Chrome, Edge, Safari, Firefox).
3. Log in with the pre-seeded student account:
   - **Email:** `student@university.edu`
   - **Password:** `password`
   - *(Alternatively, click "Create an Account" to register a custom student profile).*

### Option B: Local Web Server (e.g. VS Code Live Server)
If you prefer running the app via a local HTTP server:
1. Open the project in your IDE (VS Code).
2. Install/run the **Live Server** extension, or run:
   ```bash
   npx serve .
   ```
3. Open `http://localhost:3000` (or the server's output port) in your browser.

---

## 🧪 Testing the Security Mechanism

To test and evaluate the screenshot and recording protection features:
1. Log into the portal and click on any course.
2. Press the **`PrintScreen`** key (or **`F12`**, or **`Ctrl+P`**). 
3. Observe the secure warning screen blur the player and popup an alert.
4. Try clicking onto another window or opening the Snipping Tool. Notice that the player instantly pauses and applies a heavy blur filter.
5. Click **Student Analytics** (the bar chart icon in the header) to view the logged list of all security alerts recorded in your session.
