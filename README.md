<div align="center">

# TaskFlow

**Tasks, money, notes and cards. One private app.**

<p>
  <img src="https://img.shields.io/badge/Platform-Android%20%7C%20Web-3DDC84" alt="Platform: Android and Web">
  <img src="https://img.shields.io/badge/Works-offline-blue" alt="Works offline">
  <img src="https://img.shields.io/badge/Capacitor-8-119EFF" alt="Capacitor 8">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E" alt="Vanilla JavaScript">
</p>

[Screenshots](#screenshots) · [Features](#highlights) · [Security](#security-and-trust) · [Run](#run-the-web-app) · [Build APK](#build-the-android-apk-with-github-actions)

</div>

TaskFlow is an offline-first personal organizer for everyday student life: tasks, money, notes, a card wallet, habits and a place to save things you want to remember. Everything is stored on your own phone. There is no account, no server and no tracking.

Type the way you speak, in English or Hinglish, and TaskFlow understands dates, times, repeats, priorities and tags:

```text
kal shaam 7 baje contest !high #cp
chai 20
call Rahul tomorrow 5pm
```

The first line becomes a task, the second an expense, the third a task with a reminder.

## Screenshots

<table>
  <tr>
    <td width="25%"><a href="screenshots/1-intro.png"><img src="screenshots/1-intro.png" alt="TaskFlow home screen" width="100%"></a></td>
    <td width="25%"><a href="screenshots/2-smart-add.png"><img src="screenshots/2-smart-add.png" alt="Smart Add with natural-language entry" width="100%"></a></td>
    <td width="25%"><a href="screenshots/3-smart-search.png"><img src="screenshots/3-smart-search.png" alt="Smart Search answering a spending question" width="100%"></a></td>
    <td width="25%"><a href="screenshots/4-money.png"><img src="screenshots/4-money.png" alt="Money overview and budget folders" width="100%"></a></td>
  </tr>
  <tr>
    <td width="25%"><a href="screenshots/5-wallet.png"><img src="screenshots/5-wallet.png" alt="Wallet with sample cards" width="100%"></a></td>
    <td width="25%"><a href="screenshots/6-notes-remember.png"><img src="screenshots/6-notes-remember.png" alt="Notepad and Remember" width="100%"></a></td>
    <td width="25%"><a href="screenshots/7-progress.png"><img src="screenshots/7-progress.png" alt="Progress charts and Night wrap" width="100%"></a></td>
    <td width="25%"><a href="screenshots/8-security.png"><img src="screenshots/8-security.png" alt="Security and privacy" width="100%"></a></td>
  </tr>
</table>


## Screenshots

<p>
  <img src="screenshots/1-intro.png" width="24%" alt="Home">
  <img src="screenshots/2-smart-add.png" width="24%" alt="Smart Add">
  <img src="screenshots/3-smart-search.png" width="24%" alt="Smart Search">
  <img src="screenshots/4-money.png" width="24%" alt="Money">
  <img src="screenshots/5-wallet.png" width="24%" alt="Wallet">
  <img src="screenshots/6-notes-remember.png" width="24%" alt="Notepad and Remember">
  <img src="screenshots/7-progress.png" width="24%" alt="Progress">
  <img src="screenshots/8-security.png" width="24%" alt="Security">
</p> 
## Highlights

### Tasks and your day
- Natural-language entry in English and Hinglish, with dates, times and time ranges
- Daily, weekly, weekday and custom repeats, priorities, tags, links, checklists and time estimates
- Anytime tasks, overdue rescue and rescheduling
- Today and Upcoming lists, a **Day Line** that shows your day with a glowing "now" dot, and a timeline that shows your free gaps
- A smart month calendar with tasks, events (time, colour, repeat) and spending
- Focus timer, habit tracker, search, undo, swipe actions and long-press previews
- **Ask TaskFlow**: type a question such as "how much did I spend on food this week" or "what is due tomorrow" and get an answer from your own data

### Money
- **Money left = online + cash**, with cash history of its own
- **Free to use** sets aside bills still due, savings folders and goal money, and shows a daily amount
- **One thing to do**: cover an overspent folder, pay a due bill or assign spare money
- **Activity**: a day ribbon you can drag, a timeline, folder filters, swipe to edit or delete, and one-tap repeat of usual expenses
- **Plan**: envelope folders, drag money onto a folder, copy last month, hold and drag to reorder, merge similar folders, savings goals with an estimated finish
- Accounts, recurring bills, subscriptions, EMI and loans, split bills, an udhar ledger, reports, CSV export and hide amounts
- A recap and a shareable **Wrapped** for every finished month, cash included

### Stats and reflection
- Week, Month and Year skyline charts you can tap, a plain-language insight and a weekly goal
- **Night wrap**: swipe through what you did, what you spent, what is left and tomorrow's first task

### Notes, Wallet and Remember
- Notepad with real checklists, colours, labels, pinning, archive, a 7-day Trash and a drag-around corkboard
- **Wallet** for cards and documents: scan with the camera (auto crop and sharpen), mark whose card it is, expiry reminders, lock with a Wallet PIN. Card photos are encrypted
- **Remember**: a saved-messages chat with yourself. Type or paste a message or link, search, filter and pin it. Share text, links and pictures into TaskFlow from other apps, then turn any message into a task, note, expense or event

### Look and feel
- A calm Home: a day dial (swipe its centre for free money), a sky tint that follows the time of day, Next up, spent and left
- A bottom bar where the selected tab jumps as a bouncing bubble
- A central + button to add a task, expense, income, note or card scan from anywhere
- Theme packs, accent colours, Simple and Full modes, and an iOS-style profile editor
- **Smooth mode** removes blur effects on slower phones (Auto by default)

## Security and trust

TaskFlow keeps your data on your device and says exactly how. Open **Settings > Security & Trust** to see:

- A protection summary: app PIN, Wallet encryption, hide amounts and automatic backup
- What the app connects to, and a log of recent online activity (website name and time only)
- The full Privacy Policy and Terms of Use, shown once for you to agree to

Details:

- **App PIN**: stored as a salted, slowed-down hash. The app pauses after 5 wrong tries. A PIN is a screen lock, not strong encryption.
- **Wallet**: card photos are encrypted with AES-256-GCM using a key protected by your Wallet PIN.
- **Backups**: normal backups are readable files and never contain your PIN. **Encrypted backups** are locked with your own passphrase (AES-256-GCM, PBKDF2). If you forget the passphrase, the backup cannot be opened.
- **Not encrypted at rest**: tasks, notes, money and Remember rely on Android's app protection, your phone's screen lock and the app PIN.
- **Delete all my data** removes everything TaskFlow stored on the phone, including the Wallet and Remember.
- **Network use**: only the update check (the update link set in Settings) and, if you switch them on, contest lists from Codeforces, LeetCode, CodeChef and AtCoder. No tasks, money or notes are sent.

Your phone's own Google backup, if you have it switched on in phone settings, may also copy app data to your Google account. That is a phone setting, not part of TaskFlow.

## Run the web app

The app is a static site in `docs/`. It is built from `src/`: edit the files there, run `node build.js`, and it writes `docs/index.html`. Serve the folder locally (service workers need `localhost` or HTTPS):

```bash
cd docs
python -m http.server 8000
```

Then open <http://localhost:8000>. You can also publish `docs/` with GitHub Pages. A service worker caches the app for offline use after the first load.

## Build the Android APK with GitHub Actions

The **Build Android APK** workflow in `.github/workflows/build-apk.yml` generates the Android project, so Android Studio is not required.

### One-time setup: your private signing key

Releases are signed with a private key that only you hold. Create it once on your PC (keep the file and its password safe, in two places, and never commit them):

```bash
keytool -genkeypair -v -keystore taskflow-release.jks -alias taskflow -keyalg RSA -keysize 4096 -validity 36500
```

Turn the file into text (Windows) and copy it:

```bash
powershell -command "[Convert]::ToBase64String([IO.File]::ReadAllBytes('taskflow-release.jks'))" | clip
```

In the repository, open **Settings > Secrets and variables > Actions** and add four repository secrets:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the copied text |
| `ANDROID_KEYSTORE_PASSWORD` | the keystore password |
| `ANDROID_KEY_ALIAS` | `taskflow` |
| `ANDROID_KEY_PASSWORD` | the key password |

If the secrets are missing, the workflow falls back to `signing/debug.keystore` (if it exists) and prints a warning. Once your private key works, delete `signing/debug.keystore`, because that old key is public.

### Build

1. Open **Actions**, select **Build Android APK** and choose **Run workflow** (or push a tag such as `v2026.12.16`).
2. When it finishes, open the newest entry under **Releases** and download the APK.
3. Install it on your Android device. Android may ask you to allow installs from that source.

The workflow uses Node.js 22, Java 21 and Capacitor 8. It builds a signed release APK, prints the APK checksum and signing certificate fingerprint in the release notes, and attaches the APK to a GitHub Release. Your certificate fingerprint should be identical on every build.

On Android 13 and later, allow notifications when prompted. For exact-time reminders, enable **Alarms & reminders** for TaskFlow in system settings.

### Updating

- **Web changes** (everything in `docs/`) reach installed apps by themselves. The app checks the update link and applies new versions after saving a backup. Push the change to GitHub Pages and the app updates.
- **Native changes** (icon, permissions, plugins) need a new APK. Install it **over** the existing app. Because the signing key stays the same, your data is kept.
- If you ever change the signing key, make a backup first, uninstall, install the new APK, then restore.

## Backups

Automatic JSON backups can be saved under `Documents/TaskFlow` on Android. The app also offers backup download or share, encrypted backups and restore (normal or encrypted). Backups are ordinary files, so store them somewhere safe. A backup is needed to move data between phones.

## Project layout

```text
.
├── src/                       # Source: template, styles and js/ modules
├── build.js                   # Builds docs/index.html from src/
├── docs/
│   ├── index.html             # Built app (do not edit by hand)
│   ├── manifest.webmanifest   # Installable web app metadata
│   ├── sw.js                  # Offline app cache
│   └── icon-*.png             # PWA icons
├── branding/                  # Logo layers used to build the Android icons and splash
├── .github/workflows/
│   └── build-apk.yml          # Android APK build, signing and release workflow
├── signing/                   # Remove debug.keystore once your private key is set up
├── capacitor.config.json      # Capacitor app configuration
└── package.json               # Project metadata
```

## Technology

Vanilla HTML, CSS and JavaScript, built into a single application file, `localStorage` and IndexedDB for data, a service worker for offline web use, and Capacitor 8 with the Local Notifications and Filesystem plugins for Android. There is no frontend framework and no checked-in Android project: GitHub Actions creates and builds the native wrapper.

## Privacy in one line

TaskFlow collects nothing about you. Read the full Privacy Policy and Terms of Use in the app under **Settings > Security & Trust**.
