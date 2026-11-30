# Expense & Goals Tracker — Landing Page

Official landing page for the **Expense & Goals Tracker** mobile app (`v2`), featuring a live interactive app preview, dynamic Android APK downloads from GitHub Releases, and release history.

🌐 **Live Site:** [https://expense-track-mobile-app.pages.dev/](https://expense-track-mobile-app.pages.dev/)  
📱 **Mobile App Repo (`v2`):** [khademul-menaliam/expence_calculate_mobile_app](https://github.com/khademul-menaliam/expence_calculate_mobile_app/tree/v2)

## Features

- **Interactive Mobile Preview:** Playable 1:1 preview of the Flutter app's **Dashboard**, **Goals**, and **Settings & Profile** tabs, including live currency switching (`USD`, `BDT`, `EUR`, `INR`), quick-add transactions, category breakdown pills, and goal progress tracking.
- **Dynamic APK Downloads:** Fetches the latest release metadata from the GitHub Releases API (with `v2.0.2` fallback) and lets users choose between `arm64-v8a`, `armeabi-v7a`, and `x86_64` builds.
- **Release Changelog:** Interactive version tabs (`v2.0.2`, `v2.0.1`, `v2.0.0`) pulled from GitHub Releases.
- **Zero Build Step:** Pure HTML, CSS, and Vanilla JavaScript — works immediately on Cloudflare Pages, GitHub Pages, or any static host.

## Project Structure

```text
├── assets/
│   └── app_logo.png      # App icon
├── index.html            # Landing page markup
├── styles.css            # Brand-matched Material 3 styling
├── app.js                # Interactive preview & GitHub Releases integration
└── .gitignore            # Excludes local mobile app clone (app/)
```

## Local Preview

Open `index.html` with any static server (or Laravel Herd):

```bash
python -m http.server 8080
```

## Deployment

Deployed automatically to **Cloudflare Pages** at [https://expense-track-mobile-app.pages.dev/](https://expense-track-mobile-app.pages.dev/) from the `main` branch.

## Author

- **Khademul Islam** — [khademulislam.netlify.app](https://khademulislam.netlify.app/)

