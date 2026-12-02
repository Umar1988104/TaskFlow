TaskFlow

TaskFlow is an offline-first planner and personal organizer for students. It combines tasks, a weekly class timetable, reminders, progress reviews, notes, and an expense manager in a mobile-friendly app. Add tasks in plain English or Hinglish and TaskFlow can recognize dates, times, repeats, priorities, tags, and links.

```text
kal shaam 7 baje contest !high #cp
```

TaskFlow stores app data locally on the device. It has no account or server-side sync. Contest listings require an internet connection; the rest of the planner can be used offline after the app has loaded.

## Features

### Tasks and planning

- Natural-language task entry in English and Hinglish, including dates, times and time ranges
- Daily, weekly, weekday, and custom-day repeat schedules
- Priorities, tags, links, descriptions, checklists, and task history
- Anytime tasks with no deadline, plus overdue-task rescheduling
- List and timeline views, focus mode, search, undo, swipe actions, and quick add
- Timetable with reusable period times, multi-day class entry, holidays, cancelled classes, and optional end date
- Add homework from a class; it is linked to the subject and appears in the task list

### Money and notes

- Monthly budgets, income, accounts, and spending, savings, and plan buckets
- Plain-text expense entry, recurring bills and income, daily spending summaries, and optional daily limits
- Lending and borrowing ledger with due dates, partial payments, and reminders
- Itemized plans with paid/unpaid tracking, bucket allowances, budget checks, and alerts
- CSV expense export, PIN lock, hide-amounts option, and backup/restore
- Notes with checklists, pinning, and sharing

### Reviews and reminders

- Weekly review, completion streaks, 17-week activity heatmap, and homework progress by subject
- Task, class, morning summary, money, and weekly-review reminders
- Contest listings and countdowns for Codeforces, LeetCode, CodeChef, and AtCoder

## Run the web app

The app is a static site in `docs/`; there is no compile step or package install needed to run it in a browser. Serve the folder locally (service workers require `localhost` or HTTPS):

```bash
cd docs
python -m http.server 8000
```

Then open <http://localhost:8000>. You can also publish `docs/` with GitHub Pages. The included service worker caches the app shell for offline use after the first successful load. Browser notification behavior varies by browser; scheduled Android notifications are provided by the native wrapper.

## Build the Android APK with GitHub Actions

The repository includes a **Build Android APK** workflow in `.github/workflows/build-apk.yml`. It generates the Android project during the workflow, so Android Studio is not required on your computer.

1. Push the repository to GitHub.
2. In the repository, open **Actions** and select **Build Android APK**.
3. Choose **Run workflow** (or push a version tag such as `v6.1.0`).
4. When the run completes, download the `TaskFlow-apk` artifact and extract `app-debug.apk`.
5. Transfer the APK to your Android device and install it. Android may ask you to allow installation from that source.

The workflow uses Node.js 22, Java 21, Capacitor 8, and the repository's `signing/debug.keystore`. It uploads the APK artifact for 30 days and also creates a GitHub Release with the APK. The workflow requires GitHub Actions to be enabled and network access to download its build dependencies.

On Android 13 and later, allow notifications when prompted. For exact-time reminders, enable **Alarms & reminders** for TaskFlow in Android system settings when that option is available. Delivery can also depend on device battery and notification settings.

### Updating an installed APK

Install a newer APK over the existing TaskFlow installation to retain its on-device data. Do not uninstall the existing app first, since uninstalling clears its local data. Builds use the included debug signing key for personal/test distribution; it is not a Play Store release key. Keep a backup before changing devices or reinstalling.

## Backups and privacy

Tasks, settings, money records, notes, and related app data are stored on the device using browser storage. On Android, automatic JSON backups can be saved under `Documents/TaskFlow`; the app also offers backup download/share and restore. Backups are ordinary files, so store them somewhere safe. A backup is needed to move data between devices.

TaskFlow does not provide cloud sync. Contest import contacts the contest sites when requested, and the app may check the configured update source. No task or budget information is uploaded by the app as part of normal use.

## Project layout

```text
.
├── docs/
│   ├── index.html             # App UI, styles, and application logic
│   ├── manifest.webmanifest   # Installable web app metadata
│   ├── sw.js                  # Offline app-shell cache
│   └── icon-*.png             # App icons
├── .github/workflows/
│   └── build-apk.yml          # Android APK build and release workflow
├── signing/
│   └── debug.keystore         # Stable signing key for personal builds
├── capacitor.config.json      # Capacitor app configuration
└── package.json               # Project metadata
```

## Technology

TaskFlow uses vanilla HTML, CSS, and JavaScript in a single application file, with browser `localStorage` for data, a service worker for offline web caching, and Capacitor 8 plus Local Notifications and Filesystem plugins for Android features. There is no frontend framework or checked-in Android project; GitHub Actions creates and builds the native wrapper.
