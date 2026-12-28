# Fyrax Web

Frontend website for **Fyrax**, my final-year BEng (Hons) Software Engineering project — an IoT fire risk monitoring and alert system for homes, shops and small offices. Built with plain HTML, CSS and JavaScript, and set up so it can be installed on a phone as a PWA.

## Pages

- `index.html` - Sign in page with Admin / Users toggle
- `register.html` - Register page to create a new account
- `dashboard.html` - Main dashboard with sensor cards, chart and recent alerts
- `readings.html` - Past sensor readings table for the logged-in user's devices
- `alerts.html` - Email and Telegram alert log with 5-minute cooldown note
- `devices.html` - Device list, sensors and location maps
- `settings.html` - Alert thresholds, email/Telegram settings and extra recipient channels
- `admin.html` - Admin page to manage users and roles (only visible to admins)

## Other files

- `css/style.css` - All styling, light/dark mode and mobile/tablet layout
- `js/app.js` - Theme toggle, mobile menu, user filtering, charts and settings
- `manifest.json` - PWA settings for mobile install
- `sw.js` - Service worker for caching app files
- `icons/` - Logo and app icons

## Backend

Planned backend uses FastAPI + SQLite (`users`, `devices`, `sensors`, `sensor_readings`, `alerts`, `alert_settings`).
