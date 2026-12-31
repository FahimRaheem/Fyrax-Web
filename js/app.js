// Shared JS for Fyrax - theme, mobile menu, user device filtering, charts and settings

(function () {
  "use strict";

  // Use local backend on PC and saved HTTPS backend URL when hosted
  const CLOUD_API_BASE = "https://fyrax-backend-production.up.railway.app";
  const isLocalHost =
    location.hostname === "127.0.0.1" ||
    location.hostname === "localhost" ||
    location.protocol === "file:";
  const API_BASE = isLocalHost
    ? "http://127.0.0.1:8000"
    : (localStorage.getItem("fyrax-api-base") || CLOUD_API_BASE);

  /* ------------------------------------------------------------------------
     1. Theme Management (Default: System, Saved in localStorage)
     ------------------------------------------------------------------------ */
  const THEME_KEY = "fyrax-theme";

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("themeToggle");
    if (btn) {
      const isDark = theme === "dark";
      btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
      btn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    }
  }

  /* ------------------------------------------------------------------------
     2. Shared Crisp SVG Icons
     ------------------------------------------------------------------------ */
  const ICONS = {
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    mail: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    send: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`
  };

  /* ------------------------------------------------------------------------
     3. Toast Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("fyraxToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "fyraxToast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    // Format array or object API error details safely into readable text
    let text = message;
    if (Array.isArray(message)) {
      text = message.map((item) => item && item.msg ? item.msg : String(item)).join(", ");
    } else if (message && typeof message === "object") {
      text = message.detail || message.msg || message.message || JSON.stringify(message);
    }
    el.textContent = String(text || "");
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  // Show a centered success popup modal with an action button
  function showSuccessPopup(title, message, buttonText, redirectUrl) {
    const backdrop = document.createElement("div");
    backdrop.className = "popup-backdrop";
    backdrop.innerHTML = `
      <div class="popup-card" role="dialog" aria-modal="true">
        <div class="popup-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 6 9 17l-5-5"/>
          </svg>
        </div>
        <h2>${title}</h2>
        <p>${message}</p>
        <button type="button" class="btn btn-primary btn-block" id="popupActionBtn">${buttonText}</button>
      </div>
    `;
    document.body.appendChild(backdrop);
    document.getElementById("popupActionBtn").addEventListener("click", () => {
      backdrop.remove();
      if (redirectUrl) window.location.href = redirectUrl;
    });
  }

  /* ------------------------------------------------------------------------
     4. Realistic Sample Data (Sri Lankan Locations)
     ------------------------------------------------------------------------ */
  const DEVICES = [
    {
      id: "fx-bat-01",
      owner: "fahim@fyrax.lk",
      name: "Batticaloa Main Shop",
      code: "ESP32-BT-01",
      online: true,
      risk: "Low",
      lastSeen: "12 seconds ago",
      address: "42 Trinco Road, Batticaloa",
      district: "Batticaloa",
      coords: "7.7170° N, 81.7000° E",
      sensors: ["DHT22", "MQ-2", "Flame"],
      uptime: "99.4%",
      pinX: 56,
      pinY: 46
    },
    {
      id: "fx-kal-02",
      owner: "nimal.shop@gmail.com",
      name: "Kallady Home Kitchen",
      code: "ESP32-KL-02",
      online: true,
      risk: "Medium",
      lastSeen: "8 seconds ago",
      address: "18 Beach Road, Kallady",
      district: "Batticaloa",
      coords: "7.7024° N, 81.7145° E",
      sensors: ["DHT22", "MQ-2", "Flame"],
      uptime: "98.9%",
      pinX: 68,
      pinY: 58
    },
    {
      id: "fx-che-03",
      owner: "rizna.home@gmail.com",
      name: "Chenkalady Store Room",
      code: "ESP32-CH-03",
      online: true,
      risk: "Low",
      lastSeen: "24 seconds ago",
      address: "105 Main Street, Chenkalady",
      district: "Batticaloa",
      coords: "7.7852° N, 81.5732° E",
      sensors: ["DHT22", "MQ-2", "Flame"],
      uptime: "97.6%",
      pinX: 34,
      pinY: 36
    },
    {
      id: "fx-era-04",
      owner: "kavinda.office@gmail.com",
      name: "Eravur Small Office",
      code: "ESP32-ER-04",
      online: false,
      risk: "Low",
      lastSeen: "14 minutes ago",
      address: "71 Station Road, Eravur",
      district: "Batticaloa",
      coords: "7.7755° N, 81.6080° E",
      sensors: ["DHT22", "MQ-2", "Flame"],
      uptime: "94.2%",
      pinX: 44,
      pinY: 28
    }
  ];

  // Return only the devices, alerts & readings owned by the signed-in user
  function getActiveUserEmail() {
    const saved = localStorage.getItem("fyrax-user-email");
    if (saved) return saved.toLowerCase();
    const role = localStorage.getItem("fyrax-role") || "user";
    return role === "admin" ? "fahim@fyrax.lk" : "nimal.shop@gmail.com";
  }

  function getUserDevices() {
    const email = getActiveUserEmail();
    return DEVICES.filter((d) => d.owner.toLowerCase() === email);
  }

  function getUserDeviceNames() {
    return new Set(getUserDevices().map((d) => d.name));
  }

  function getUserAlerts() {
    const names = getUserDeviceNames();
    return ALERTS_LIST.filter((a) => names.has(a.device));
  }

  // Three simulation states cycled by "Simulate reading"
  const SIM_STATES = [
    {
      risk: "Low",
      score: 18,
      reason: "Temperature, humidity and smoke are within normal room limits. No flame detected.",
      temp: { value: "29.4", unit: "°C", status: "Normal", level: "low", spark: [28.6, 28.9, 29.0, 29.2, 29.1, 29.5, 29.4] },
      humidity: { value: "66", unit: "%", status: "Normal", level: "low", spark: [68, 67, 67, 66, 65, 66, 66] },
      smoke: { value: "118", unit: "ppm", status: "Clear", level: "low", spark: [112, 115, 110, 119, 121, 116, 118] },
      flame: { value: "None", unit: "", status: "Safe", level: "low", spark: [0, 0, 0, 0, 0, 0, 0] },
      alertsToday: 1,
      chartEnd: { smoke: 118, temp: 29.4, hum: 66 }
    },
    {
      risk: "High",
      score: 91,
      reason: "Smoke surged past 480 ppm while temperature jumped to 54.2°C with IR flame detected. Alerts dispatched.",
      temp: { value: "54.2", unit: "°C", status: "Critical", level: "high", spark: [31, 34, 38, 43, 48, 52, 54.2] },
      humidity: { value: "34", unit: "%", status: "Dropping", level: "high", spark: [64, 58, 52, 47, 41, 37, 34] },
      smoke: { value: "512", unit: "ppm", status: "Critical", level: "high", spark: [130, 185, 260, 340, 415, 470, 512] },
      flame: { value: "Detected", unit: "", status: "Active IR", level: "high", spark: [0, 0, 0.2, 0.6, 1, 1, 1] },
      alertsToday: 3,
      chartEnd: { smoke: 512, temp: 54.2, hum: 34 }
    },
    {
      risk: "Medium",
      score: 58,
      reason: "Elevated MQ-2 smoke reading (268 ppm) with rising warmth. Monitoring closely to rule out cooking steam.",
      temp: { value: "37.8", unit: "°C", status: "Elevated", level: "medium", spark: [29.8, 30.5, 32.0, 33.4, 35.1, 36.6, 37.8] },
      humidity: { value: "58", unit: "%", status: "Watch", level: "medium", spark: [65, 64, 62, 61, 60, 59, 58] },
      smoke: { value: "268", unit: "ppm", status: "Elevated", level: "medium", spark: [120, 145, 170, 198, 224, 249, 268] },
      flame: { value: "None", unit: "", status: "Safe", level: "low", spark: [0, 0, 0, 0, 0, 0, 0] },
      alertsToday: 2,
      chartEnd: { smoke: 268, temp: 37.8, hum: 58 }
    }
  ];

  // Base 24-hour trend (every 2 hours = 13 points)
  const CHART_LABELS = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00", "Now"];
  const BASE_SMOKE = [108, 104, 102, 118, 142, 130, 165, 148, 128, 152, 136, 122, 118];
  const BASE_TEMP  = [26.8, 26.2, 25.9, 27.1, 29.4, 31.2, 33.0, 33.5, 32.1, 30.6, 29.8, 28.9, 29.4];
  const BASE_HUM   = [74, 76, 77, 72, 68, 63, 58, 56, 60, 64, 67, 68, 66];

  const READINGS_DATA = {
    today: [
      { time: "Today, 14:22", device: "Kallady Home Kitchen", temp: "37.8 °C", hum: "58%", smoke: "268 ppm", flame: "None", risk: "Medium" },
      { time: "Today, 13:55", device: "Batticaloa Main Shop", temp: "29.4 °C", hum: "66%", smoke: "118 ppm", flame: "None", risk: "Low" },
      { time: "Today, 12:18", device: "Kallady Home Kitchen", temp: "51.6 °C", hum: "36%", smoke: "488 ppm", flame: "Detected", risk: "High" },
      { time: "Today, 11:40", device: "Chenkalady Store Room", temp: "30.1 °C", hum: "62%", smoke: "134 ppm", flame: "None", risk: "Low" },
      { time: "Today, 09:15", device: "Batticaloa Main Shop", temp: "28.9 °C", hum: "69%", smoke: "112 ppm", flame: "None", risk: "Low" },
      { time: "Today, 07:50", device: "Eravur Small Office", temp: "27.4 °C", hum: "71%", smoke: "106 ppm", flame: "None", risk: "Low" }
    ],
    week: [
      { time: "25 Dec, 18:40", device: "Kallady Home Kitchen", temp: "35.2 °C", hum: "60%", smoke: "242 ppm", flame: "None", risk: "Medium" },
      { time: "24 Dec, 16:12", device: "Batticaloa Main Shop", temp: "48.9 °C", hum: "39%", smoke: "462 ppm", flame: "Detected", risk: "High" },
      { time: "23 Dec, 10:05", device: "Chenkalady Store Room", temp: "31.0 °C", hum: "64%", smoke: "128 ppm", flame: "None", risk: "Low" },
      { time: "22 Dec, 20:30", device: "Kallady Home Kitchen", temp: "34.6 °C", hum: "61%", smoke: "215 ppm", flame: "None", risk: "Medium" },
      { time: "21 Dec, 14:15", device: "Eravur Small Office", temp: "29.0 °C", hum: "67%", smoke: "115 ppm", flame: "None", risk: "Low" },
      { time: "20 Dec, 08:45", device: "Batticaloa Main Shop", temp: "28.2 °C", hum: "72%", smoke: "102 ppm", flame: "None", risk: "Low" }
    ],
    month: [
      { time: "18 Dec, 19:20", device: "Chenkalady Store Room", temp: "53.1 °C", hum: "33%", smoke: "504 ppm", flame: "Detected", risk: "High" },
      { time: "14 Dec, 13:10", device: "Kallady Home Kitchen", temp: "36.4 °C", hum: "59%", smoke: "258 ppm", flame: "None", risk: "Medium" },
      { time: "09 Dec, 11:30", device: "Batticaloa Main Shop", temp: "30.2 °C", hum: "65%", smoke: "126 ppm", flame: "None", risk: "Low" },
      { time: "05 Dec, 15:48", device: "Eravur Small Office", temp: "34.0 °C", hum: "57%", smoke: "229 ppm", flame: "None", risk: "Medium" },
      { time: "02 Dec, 09:05", device: "Kallady Home Kitchen", temp: "28.8 °C", hum: "70%", smoke: "109 ppm", flame: "None", risk: "Low" },
      { time: "01 Dec, 06:30", device: "Batticaloa Main Shop", temp: "27.1 °C", hum: "75%", smoke: "98 ppm", flame: "None", risk: "Low" }
    ]
  };

  let ALERTS_LIST = [
    {
      device: "Kallady Home Kitchen",
      location: "18 Beach Road, Kallady",
      reason: "Smoke surged to 488 ppm with IR flame detected (51.6°C).",
      time: "Today, 12:18",
      risk: "High",
      channels: ["Email", "Telegram"]
    },
    {
      device: "Batticaloa Main Shop",
      location: "42 Trinco Road, Batticaloa",
      reason: "High smoke reading (462 ppm) and rapid heat rise.",
      time: "24 Dec, 16:12",
      risk: "High",
      channels: ["Email", "Telegram"]
    },
    {
      device: "Kallady Home Kitchen",
      location: "18 Beach Road, Kallady",
      reason: "Elevated smoke reading (268 ppm) — watch status logged.",
      time: "Today, 14:22",
      risk: "Medium",
      channels: ["Telegram"]
    },
    {
      device: "Chenkalady Store Room",
      location: "105 Main Street, Chenkalady",
      reason: "Sustained smoke spike (504 ppm) with flame detected.",
      time: "18 Dec, 19:20",
      risk: "High",
      channels: ["Email", "Telegram"]
    }
  ];

  let USERS_DATA = [
    { id: 1, name: "Abdul Raheem Fahim", email: "fahim@fyrax.lk", phone: "+94 77 412 8890", district: "Batticaloa", devices: 2, role: "Admin", active: true },
    { id: 2, name: "Dr. Rusthi Ibralebbe", email: "rusthi@passionatefire.lk", phone: "+94 77 908 1122", district: "Batticaloa", devices: 1, role: "Admin", active: true },
    { id: 3, name: "Nimal Perera", email: "nimal.shop@gmail.com", phone: "+94 71 334 5509", district: "Kallady", devices: 1, role: "User", active: true },
    { id: 4, name: "Fathima Rizna", email: "rizna.home@gmail.com", phone: "+94 76 221 7743", district: "Chenkalady", devices: 1, role: "User", active: true },
    { id: 5, name: "Kavinda Silva", email: "kavinda.office@gmail.com", phone: "+94 75 609 3318", district: "Eravur", devices: 1, role: "User", active: false }
  ];

  /* ------------------------------------------------------------------------
     5. Helper Rendering Functions
     ------------------------------------------------------------------------ */
  function riskPillHTML(risk) {
    const cls = risk.toLowerCase();
    return `<span class="risk-pill risk-${cls}">${risk}</span>`;
  }

  function channelTagsHTML(channels) {
    return channels.map((ch) => {
      if (ch === "Telegram") {
        return `<span class="tag telegram">${ICONS.send} Telegram</span>`;
      }
      return `<span class="tag">${ICONS.mail} Email</span>`;
    }).join(" ");
  }

  function sparklineSVG(values, color) {
    const w = 112, h = 40, pad = 4;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const pts = values.map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    const areaPts = `${pad},${h - pad} ${pts} ${w - pad},${h - pad}`;
    return `
      <svg class="sparkline" viewBox="0 0 ${w} ${h}" aria-hidden="true">
        <polygon points="${areaPts}" fill="${color}" opacity="0.13"></polygon>
        <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></polyline>
      </svg>`;
  }

  function render24hChart(state) {
    const container = document.getElementById("trendChart");
    if (!container) return;

    const end = state.chartEnd || { smoke: 10, temp: 25, hum: 60 };
    const smoke = BASE_SMOKE.slice(0, -1).concat(end.smoke);
    const temp = BASE_TEMP.slice(0, -1).concat(end.temp);
    const hum = BASE_HUM.slice(0, -1).concat(end.hum);

    const W = 820, H = 260, pL = 46, pR = 18, pT = 18, pB = 34;
    const plotW = W - pL - pR;
    const plotH = H - pT - pB;

    const maxSmoke = Math.max(550, ...smoke);
    const xAt = (i) => pL + (i / (CHART_LABELS.length - 1)) * plotW;
    // Normalize all three series cleanly into 0..100 visual scale
    const ySmoke = (v) => pT + plotH - (v / maxSmoke) * plotH;
    const yTemp = (v) => pT + plotH - ((v - 15) / 50) * plotH;
    const yHum = (v) => pT + plotH - (v / 100) * plotH;

    const linePts = (arr, yFn) => arr.map((v, i) => `${xAt(i).toFixed(1)},${yFn(v).toFixed(1)}`).join(" ");

    let gridLines = "";
    for (let g = 0; g <= 4; g++) {
      const y = pT + (g / 4) * plotH;
      const pct = 100 - g * 25;
      gridLines += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="var(--chart-grid)" stroke-width="1"/>`;
      gridLines += `<text x="${pL - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-family="IBM Plex Mono, monospace" fill="var(--chart-axis)">${pct}%</text>`;
    }

    let xLabels = "";
    CHART_LABELS.forEach((lbl, i) => {
      if (i % 2 === 0 || i === CHART_LABELS.length - 1) {
        xLabels += `<text x="${xAt(i)}" y="${H - 10}" text-anchor="middle" font-size="11" font-family="IBM Plex Mono, monospace" fill="var(--chart-axis)">${lbl}</text>`;
      }
    });

    const lastIdx = smoke.length - 1;
    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="24-hour sensor trend chart showing smoke, temperature and humidity">
        ${gridLines}
        ${xLabels}
        <polyline points="${linePts(hum, yHum)}" fill="none" stroke="#17B26A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"></polyline>
        <polyline points="${linePts(temp, yTemp)}" fill="none" stroke="#F39A0B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"></polyline>
        <polyline points="${linePts(smoke, ySmoke)}" fill="none" stroke="#5468FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"></polyline>
        <circle cx="${xAt(lastIdx)}" cy="${yHum(hum[lastIdx])}" r="4.5" fill="#17B26A" stroke="var(--surface)" stroke-width="2"></circle>
        <circle cx="${xAt(lastIdx)}" cy="${yTemp(temp[lastIdx])}" r="4.5" fill="#F39A0B" stroke="var(--surface)" stroke-width="2"></circle>
        <circle cx="${xAt(lastIdx)}" cy="${ySmoke(smoke[lastIdx])}" r="5" fill="#5468FF" stroke="var(--surface)" stroke-width="2"></circle>
      </svg>`;
  }

  /* ------------------------------------------------------------------------
     6. Dashboard Controller
     ------------------------------------------------------------------------ */
  let simIndex = 0;

  function formatTimestamp(isoStr) {
    if (!isoStr) return "—";
    const dt = new Date(isoStr.endsWith("Z") ? isoStr : `${isoStr}Z`);
    if (Number.isNaN(dt.getTime())) return isoStr;
    return dt.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function parseChannels(channelStr) {
    const c = (channelStr || "").toLowerCase();
    if (c === "both") return ["Email", "Telegram"];
    if (c === "telegram") return ["Telegram"];
    return ["Email"];
  }

  // Convert live database readings for a device into dashboard state
  function buildStateFromLive(device, devReadings, alertsTodayCount) {
    if (!devReadings.length) {
      return {
        risk: "Low",
        score: 0,
        reason: "Waiting for the first sensor reading from this ESP32 device.",
        alertsToday: alertsTodayCount,
        temp: { value: "—", unit: "°C", status: "Waiting", level: "low", spark: [0, 0, 0, 0] },
        humidity: { value: "—", unit: "%", status: "Waiting", level: "low", spark: [0, 0, 0, 0] },
        smoke: { value: "—", unit: "ppm", status: "Waiting", level: "low", spark: [0, 0, 0, 0] },
        flame: { value: "None", unit: "", status: "Clear", level: "low", spark: [0, 0, 0, 0] },
        chartEnd: { smoke: 10, temp: 25, hum: 60 }
      };
    }

    const latest = devReadings[0];
    const chronological = devReadings.slice(0, 12).reverse();
    const tempSeries = chronological.map((r) => Number(r.temperature ?? 0));
    const humSeries = chronological.map((r) => Number(r.humidity ?? 0));
    const smokeSeries = chronological.map((r) => Number(r.smoke_ppm ?? 0));
    const flameSeries = chronological.map((r) => (r.flame_detected ? 100 : 10));

    const tVal = Number(latest.temperature ?? 0);
    const hVal = Number(latest.humidity ?? 0);
    const sVal = Number(latest.smoke_ppm ?? 0);
    const flameOn = Boolean(latest.flame_detected);
    const risk = latest.risk_level || "Low";
    const score = Number(latest.risk_score ?? 15);

    const reasons = [];
    if (flameOn) reasons.push("Flame detected");
    if (sVal >= 300) reasons.push(`High smoke (${sVal} ppm)`);
    else if (sVal >= 150) reasons.push(`Elevated smoke (${sVal} ppm)`);
    if (tVal >= 50) reasons.push(`High temperature (${tVal}°C)`);
    else if (tVal >= 38) reasons.push(`Rising temperature (${tVal}°C)`);

    const reasonText = reasons.length
      ? `${reasons.join(", ")} logged at ${formatTimestamp(latest.recorded_at)}.`
      : `Temperature (${tVal}°C), humidity (${hVal}%) and smoke (${sVal} ppm) are within normal limits.`;

    return {
      risk,
      score,
      reason: reasonText,
      alertsToday: alertsTodayCount,
      temp: {
        value: tVal.toFixed(1),
        unit: "°C",
        status: tVal >= 50 ? "High" : tVal >= 38 ? "Warm" : "Normal",
        level: tVal >= 50 ? "high" : tVal >= 38 ? "medium" : "low",
        spark: tempSeries.length > 1 ? tempSeries : [tVal, tVal]
      },
      humidity: {
        value: Math.round(hVal),
        unit: "%",
        status: "Normal",
        level: "low",
        spark: humSeries.length > 1 ? humSeries : [hVal, hVal]
      },
      smoke: {
        value: Math.round(sVal),
        unit: "ppm",
        status: sVal >= 300 ? "Danger" : sVal >= 150 ? "Elevated" : "Clear",
        level: sVal >= 300 ? "high" : sVal >= 150 ? "medium" : "low",
        spark: smokeSeries.length > 1 ? smokeSeries : [sVal, sVal]
      },
      flame: {
        value: flameOn ? "Detected" : "None",
        unit: "",
        status: flameOn ? "Active" : "Clear",
        level: flameOn ? "high" : "low",
        spark: flameSeries.length > 1 ? flameSeries : [flameOn ? 100 : 10, flameOn ? 100 : 10]
      },
      chartEnd: { smoke: sVal, temp: tVal, hum: hVal }
    };
  }

  function renderDashboard(state, device, allDevices, liveAlerts) {
    const devicesList = Array.isArray(allDevices) ? allDevices : [];
    const alertsList = Array.isArray(liveAlerts) ? liveAlerts : [];

    const devStatusChip = document.getElementById("deviceStatusChip");
    if (devStatusChip) {
      devStatusChip.className = "status-chip" + (device.online ? "" : " offline");
      devStatusChip.innerHTML = `<span class="status-dot"></span> ${device.online ? "Online" : "Waiting"} · ${device.lastSeen}`;
    }

    // KPI Row
    const onlineCount = devicesList.filter((d) => d.online).length;
    const kpiOnline = document.getElementById("kpiDevicesOnline");
    const kpiAlerts = document.getElementById("kpiAlertsToday");
    const kpiRisk = document.getElementById("kpiCurrentRisk");
    const kpiUptime = document.getElementById("kpiUptime");
    const kpiRiskIcon = document.getElementById("kpiRiskIcon");

    if (kpiOnline) kpiOnline.textContent = `${onlineCount}/${devicesList.length}`;
    if (kpiAlerts) kpiAlerts.textContent = state.alertsToday;
    if (kpiRisk) {
      kpiRisk.textContent = state.risk;
      kpiRisk.style.color = state.risk === "High" ? "var(--risk-high)" : state.risk === "Medium" ? "var(--risk-med)" : "var(--risk-low)";
    }
    if (kpiUptime) kpiUptime.textContent = device.uptime;
    if (kpiRiskIcon) {
      kpiRiskIcon.className = "icon-box " + (state.risk === "High" ? "high" : state.risk === "Medium" ? "med" : "low");
    }

    // Semicircular Risk Gauge (arc length = 251.33 for r=80)
    const arcLen = 251.33;
    const gaugeFill = document.getElementById("gaugeFill");
    const gaugeScore = document.getElementById("gaugeScore");
    const gaugeLabel = document.getElementById("gaugeLabel");
    const gaugeReason = document.getElementById("gaugeReason");

    const color = state.risk === "High" ? "var(--risk-high)" : state.risk === "Medium" ? "var(--risk-med)" : "var(--risk-low)";
    if (gaugeFill) {
      gaugeFill.style.stroke = color;
      gaugeFill.style.strokeDasharray = arcLen;
      gaugeFill.style.strokeDashoffset = (arcLen * (1 - state.score / 100)).toFixed(2);
    }
    if (gaugeScore) {
      gaugeScore.textContent = `${state.score}%`;
      gaugeScore.style.color = color;
    }
    if (gaugeLabel) {
      gaugeLabel.textContent = `${state.risk} Risk`;
      gaugeLabel.style.color = color;
    }
    if (gaugeReason) {
      gaugeReason.innerHTML = `<strong>Why:</strong> ${state.reason}`;
    }

    // Sensor Cards
    const colorFor = (lvl) => lvl === "high" ? "#EB3B33" : lvl === "medium" ? "#F39A0B" : "#17B26A";
    const mapSensor = (key, data) => {
      const valEl = document.getElementById(`sensor-${key}-val`);
      const pillEl = document.getElementById(`sensor-${key}-pill`);
      const sparkEl = document.getElementById(`sensor-${key}-spark`);
      if (valEl) valEl.innerHTML = `${data.value}<span class="sensor-unit">${data.unit}</span>`;
      if (pillEl) {
        pillEl.className = `risk-pill risk-${data.level}`;
        pillEl.textContent = data.status;
      }
      if (sparkEl) sparkEl.innerHTML = sparklineSVG(data.spark, colorFor(data.level));
    };

    mapSensor("temp", state.temp);
    mapSensor("hum", state.humidity);
    mapSensor("smoke", state.smoke);
    mapSensor("flame", state.flame);

    // 24-hour chart
    render24hChart(state);

    // Recent alerts list from FastAPI database
    const recentAlertsEl = document.getElementById("recentAlertsList");
    if (recentAlertsEl) {
      const items = alertsList.slice(0, 3);
      recentAlertsEl.innerHTML = items.length
        ? items.map((a) => `
        <div class="list-item">
          <div>
            <div class="list-item-title">${a.device_name}</div>
            <div class="list-item-sub">${a.reason}</div>
            <div class="list-item-meta">
              ${riskPillHTML(a.risk_level)}
              ${channelTagsHTML(parseChannels(a.channel))}
              <span class="mono" style="font-size:0.74rem;color:var(--text-muted);">${formatTimestamp(a.created_at)}</span>
            </div>
          </div>
        </div>
      `).join("")
        : `<div class="list-item"><div class="list-item-sub">No alerts recorded in the database yet.</div></div>`;
    }

    // Device status list from FastAPI database
    const deviceStatusEl = document.getElementById("deviceStatusList");
    if (deviceStatusEl) {
      deviceStatusEl.innerHTML = devicesList.map((d) => {
        const displayRisk = d.id === device.id ? state.risk : d.risk;
        return `
          <div class="list-item" style="align-items:center;">
            <div>
              <div class="list-item-title">${d.name}</div>
              <div class="list-item-sub">${d.address} · <span class="mono">${d.code}</span></div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
              ${riskPillHTML(displayRisk)}
              <span class="status-chip ${d.online ? "" : "offline"}" style="padding:4px 9px;font-size:0.74rem;">
                <span class="status-dot"></span> ${d.online ? "Online" : "Waiting"}
              </span>
            </div>
          </div>`;
      }).join("");
    }
  }

  function initDashboard() {
    const select = document.getElementById("deviceSelect");
    const simBtn = document.getElementById("simulateBtn");
    if (!select) return;

    const token = localStorage.getItem("fyrax-token") || "";
    const headers = { "X-Session-Token": token };

    async function loadDashboard() {
      try {
        const [devRes, readRes, alertRes] = await Promise.all([
          fetch(`${API_BASE}/api/devices`, { headers }),
          fetch(`${API_BASE}/api/readings?limit=100`, { headers }),
          fetch(`${API_BASE}/api/alerts?limit=50`, { headers })
        ]);

        const devData = await devRes.json();
        const readData = await readRes.json();
        const alertData = await alertRes.json();

        const rawDevices = devData.devices || [];
        const liveReadings = readData.readings || [];
        const liveAlerts = alertData.alerts || [];

        if (rawDevices.length === 0) {
          select.innerHTML = `<option value="">No connected devices</option>`;
          const kpiOnline = document.getElementById("kpiDevicesOnline");
          if (kpiOnline) kpiOnline.textContent = "0/0";
          const kpiAlerts = document.getElementById("kpiAlertsToday");
          if (kpiAlerts) kpiAlerts.textContent = "0";
          const alertsEl = document.getElementById("recentAlertsList");
          if (alertsEl) alertsEl.innerHTML = `<div class="list-item"><div class="list-item-sub">No alerts recorded yet.</div></div>`;
          const devListEl = document.getElementById("deviceStatusList");
          if (devListEl) devListEl.innerHTML = `<div class="list-item"><div class="list-item-sub">No ESP32 devices linked yet. Add one in Device &amp; location.</div></div>`;
          return;
        }

        // Map backend devices with latest reading status
        const mappedDevices = rawDevices.map((d) => {
          const devReads = liveReadings.filter((r) => r.device_id === d.id);
          const latest = devReads[0];
          return {
            id: String(d.id),
            numId: d.id,
            name: d.device_name,
            code: d.device_code,
            address: `${d.street_address}, ${d.suburb}, ${d.state} ${d.postcode}`,
            online: devReads.length > 0,
            lastSeen: latest ? formatTimestamp(latest.recorded_at) : "No readings yet",
            risk: latest ? latest.risk_level : "Low",
            uptime: devReads.length > 0 ? "99.9%" : "—"
          };
        });

        select.innerHTML = mappedDevices.map((d) =>
          `<option value="${d.id}">${d.name} (${d.code})</option>`
        ).join("");

        const savedDev = localStorage.getItem("fyrax-device");
        if (savedDev && mappedDevices.some((d) => d.id === savedDev)) {
          select.value = savedDev;
        }

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const alertsTodayCount = liveAlerts.filter((a) => {
          const dt = new Date(a.created_at.endsWith("Z") ? a.created_at : `${a.created_at}Z`);
          return dt >= todayStart;
        }).length;

        const currentDevice = () => mappedDevices.find((d) => d.id === select.value) || mappedDevices[0];

        const drawCurrent = () => {
          const dev = currentDevice();
          const devReads = liveReadings.filter((r) => r.device_id === dev.numId);
          const state = buildStateFromLive(dev, devReads, alertsTodayCount);
          renderDashboard(state, dev, mappedDevices, liveAlerts);
        };

        drawCurrent();

        select.addEventListener("change", () => {
          localStorage.setItem("fyrax-device", select.value);
          drawCurrent();
          showToast(`Switched to ${currentDevice().name}`);
        });

        if (simBtn) {
          simBtn.addEventListener("click", () => {
            simIndex = (simIndex + 1) % SIM_STATES.length;
            const st = SIM_STATES[simIndex];
            const dev = currentDevice();
            renderDashboard({ ...st, alertsToday: alertsTodayCount }, dev, mappedDevices, liveAlerts);
            showToast(`Simulated ${st.risk} risk reading on ${dev.name}`);
          });
        }
      } catch (err) {
        showToast("Backend server is not running on port 8000.");
      }
    }

    loadDashboard();
  }

  /* ------------------------------------------------------------------------
     7. Readings Page Controller (Live FastAPI sensor_readings table)
     ------------------------------------------------------------------------ */
  function initReadings() {
    const tbody = document.getElementById("readingsBody");
    const filterGroup = document.getElementById("readingsFilter");
    if (!tbody || !filterGroup) return;

    const token = localStorage.getItem("fyrax-token") || "";
    let liveRows = [];

    function draw(range) {
      const now = Date.now();
      const maxAgeMs =
        range === "today" ? 24 * 60 * 60 * 1000
        : range === "week" ? 7 * 24 * 60 * 60 * 1000
        : 30 * 24 * 60 * 60 * 1000;

      const filtered = liveRows.filter((r) => {
        const dt = new Date(r.recorded_at.endsWith("Z") ? r.recorded_at : `${r.recorded_at}Z`);
        return !Number.isNaN(dt.getTime()) && (now - dt.getTime()) <= maxAgeMs;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:26px;">No readings recorded in this period.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((r) => `
        <tr>
          <td class="mono">${formatTimestamp(r.recorded_at)}</td>
          <td style="font-weight:600;">${r.device_name} <span class="mono" style="font-size:0.76rem;color:var(--text-muted);">(${r.device_code})</span></td>
          <td class="mono">${Number(r.temperature ?? 0).toFixed(1)}°C</td>
          <td class="mono">${Math.round(Number(r.humidity ?? 0))}%</td>
          <td class="mono">${Math.round(Number(r.smoke_ppm ?? 0))} ppm</td>
          <td>${r.flame_detected ? `<span class="risk-pill risk-high">Detected</span>` : `<span style="color:var(--text-muted);">None</span>`}</td>
          <td>${riskPillHTML(r.risk_level)}</td>
        </tr>
      `).join("");
    }

    async function loadReadings() {
      try {
        const res = await fetch(`${API_BASE}/api/readings?limit=200`, {
          headers: { "X-Session-Token": token }
        });
        const data = await res.json();
        if (!res.ok) {
          tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:26px;">${data.detail || "Could not load readings."}</td></tr>`;
          return;
        }
        liveRows = data.readings || [];
        draw("today");
      } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:26px;">Backend server is not running on port 8000.</td></tr>`;
      }
    }

    filterGroup.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterGroup.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        draw(btn.dataset.range);
      });
    });

    loadReadings();
  }

  /* ------------------------------------------------------------------------
     8. Alerts Page Controller (Live FastAPI alerts table)
     ------------------------------------------------------------------------ */
  function initAlerts() {
    const container = document.getElementById("alertsFullList");
    if (!container) return;

    const token = localStorage.getItem("fyrax-token") || "";

    async function loadAlerts() {
      try {
        const res = await fetch(`${API_BASE}/api/alerts?limit=100`, {
          headers: { "X-Session-Token": token }
        });
        const data = await res.json();
        if (!res.ok) {
          container.innerHTML = `<div class="list-item" style="padding:22px;text-align:center;justify-content:center;color:var(--text-muted);">${data.detail || "Could not load alerts."}</div>`;
          return;
        }
        const liveAlerts = data.alerts || [];
        if (liveAlerts.length === 0) {
          container.innerHTML = `<div class="list-item" style="padding:22px;text-align:center;justify-content:center;color:var(--text-muted);">No alerts recorded in the database yet.</div>`;
          return;
        }

        container.innerHTML = liveAlerts.map((a) => `
          <div class="list-item" style="padding:18px;">
            <div style="flex:1;">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
                <span class="list-item-title" style="font-size:1rem;">${a.device_name}</span>
                <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">${a.device_code}</span>
                ${riskPillHTML(a.risk_level)}
              </div>
              <div class="list-item-sub" style="font-size:0.89rem;">${a.reason}</div>
              <div class="list-item-meta" style="margin-top:10px;">
                ${channelTagsHTML(parseChannels(a.channel))}
                <span class="tag neutral">${a.location}</span>
              </div>
            </div>
            <div class="mono" style="font-size:0.8rem;color:var(--text-muted);white-space:nowrap;">${formatTimestamp(a.created_at)}</div>
          </div>
        `).join("");
      } catch (err) {
        container.innerHTML = `<div class="list-item" style="padding:22px;text-align:center;justify-content:center;color:var(--text-muted);">Backend server is not running on port 8000.</div>`;
      }
    }

    loadAlerts();
  }

  /* ------------------------------------------------------------------------
     9. Devices & Stylized Location Map Controller (User's devices only)
     ------------------------------------------------------------------------ */
  function stylizedMapSVG(d) {
    const pinColor = d.risk === "High" ? "#EB3B33" : d.risk === "Medium" ? "#F39A0B" : "#5468FF";
    return `
      <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-label="Stylized map pin for ${d.name}">
        <rect width="360" height="160" fill="var(--map-bg)"/>
        <!-- Water / Lagoon -->
        <path d="M270 0 C250 48, 290 95, 255 160 L360 160 L360 0 Z" fill="var(--map-water)"/>
        <!-- City Blocks -->
        <rect x="28" y="20" width="66" height="36" rx="6" fill="var(--map-block)"/>
        <rect x="116" y="18" width="84" height="44" rx="6" fill="var(--map-block)"/>
        <rect x="44" y="80" width="76" height="50" rx="6" fill="var(--map-block)"/>
        <rect x="142" y="88" width="90" height="42" rx="6" fill="var(--map-block)"/>
        <!-- Roads -->
        <path d="M0 68 L280 68 M104 0 L104 160 M216 0 L216 160 M0 138 L265 138" stroke="var(--map-road)" stroke-width="5" stroke-linecap="round"/>
        <!-- Pin Glow & Marker -->
        <g transform="translate(${(d.pinX / 100) * 320}, ${(d.pinY / 100) * 145})">
          <circle r="20" fill="${pinColor}" opacity="0.22"></circle>
          <circle r="10" fill="${pinColor}" stroke="#FFFFFF" stroke-width="3"></circle>
        </g>
      </svg>`;
  }

  function initDevices() {
    const grid = document.getElementById("devicesGrid");
    if (!grid) return;

    const token = localStorage.getItem("fyrax-token") || "";
    const role = (localStorage.getItem("fyrax-role") || "user").toLowerCase();
    const myEmail = localStorage.getItem("fyrax-user-email") || "";
    const openBtn = document.getElementById("openAddDeviceBtn");
    const cancelBtn = document.getElementById("cancelAddDeviceBtn");
    const formCard = document.getElementById("addDeviceCard");
    const form = document.getElementById("addDeviceForm");
    const ownerField = document.getElementById("devOwnerField");
    const ownerSelect = document.getElementById("devOwnerSelect");
    let keepFormOpen = false;

    // Show user selector dropdown when logged in as admin
    async function loadOwnerOptions() {
      if (role !== "admin" || !ownerField || !ownerSelect) return;
      ownerField.style.display = "block";
      ownerSelect.required = true;
      try {
        const res = await fetch(`${API_BASE}/api/admin/users`, {
          headers: { "X-Session-Token": token }
        });
        if (!res.ok) return;
        const data = await res.json();
        const users = data.users || [];
        ownerSelect.innerHTML = `<option value="">Choose a registered user...</option>` +
          users.map((u) => `<option value="${u.email}">${u.full_name} (${u.email})</option>`).join("");
      } catch (err) {}
    }

    if (role === "admin") {
      loadOwnerOptions();
    }

    // Toggle Add Device form card
    if (openBtn && formCard) {
      openBtn.addEventListener("click", () => {
        const isHidden = formCard.style.display === "none";
        formCard.style.display = isHidden ? "block" : "none";
        if (isHidden) {
          const focusTarget = (role === "admin" && ownerSelect) ? ownerSelect : document.getElementById("devCode");
          if (focusTarget) focusTarget.focus();
        }
      });
    }
    if (cancelBtn && formCard) {
      cancelBtn.addEventListener("click", () => {
        formCard.style.display = "none";
      });
    }

    const searchInput = document.getElementById("deviceSearchInput");
    let allDevices = [];

    // Render compact single-row table for matched devices
    function renderDevicesTable(list) {
      if (allDevices.length === 0) {
        const emptyMsg = "Click <strong>+ Add Device</strong> above to link the first ESP32 node.";
        grid.innerHTML = `<article class="card" style="grid-column:1 / -1;text-align:center;padding:34px 20px;"><h2 class="card-title">No devices connected</h2><p class="card-caption" style="margin-top:6px;">${emptyMsg}</p></article>`;
        return;
      }
      if (list.length === 0) {
        grid.innerHTML = `<article class="card" style="grid-column:1 / -1;text-align:center;padding:24px 20px;"><p class="card-caption">No matching devices found.</p></article>`;
        return;
      }
      grid.innerHTML = `
        <article class="card" style="grid-column:1 / -1;">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Device</th>
                  <th>Code</th>
                  <th>Owner</th>
                  <th>Premises Address</th>
                  <th>Registered</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${list.map((d) => {
                  const fullAddress = `${d.street_address}, ${d.suburb}, ${d.state} ${d.postcode}`;
                  const addedDate = d.created_at ? new Date(d.created_at).toLocaleDateString() : "";
                  const ownerLabel = d.owner_name || d.owner_email || "—";
                  return `
                    <tr>
                      <td style="font-weight:700;white-space:nowrap;">${d.device_name}</td>
                      <td class="mono" style="font-size:0.83rem;white-space:nowrap;">${d.device_code}</td>
                      <td style="white-space:nowrap;">${ownerLabel}</td>
                      <td style="font-size:0.88rem;">${fullAddress}</td>
                      <td class="mono" style="font-size:0.83rem;white-space:nowrap;">${addedDate}</td>
                      <td><span class="status-chip"><span class="status-dot"></span> Paired</span></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </article>
      `;
    }

    function applyDeviceFilter() {
      const term = searchInput ? searchInput.value.trim().toLowerCase() : "";
      if (!term) {
        renderDevicesTable(allDevices);
        return;
      }
      const filtered = allDevices.filter((d) => {
        const text = `${d.device_name} ${d.device_code} ${d.owner_name || ""} ${d.owner_email || ""} ${d.street_address} ${d.suburb} ${d.state} ${d.postcode}`.toLowerCase();
        return text.includes(term);
      });
      renderDevicesTable(filtered);
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyDeviceFilter);
    }

    // Load devices linked to the logged-in account from FastAPI
    async function loadDevices() {
      try {
        const res = await fetch(`${API_BASE}/api/devices`, {
          headers: { "X-Session-Token": token }
        });
        const data = await res.json();
        if (!res.ok) {
          grid.innerHTML = `<article class="card" style="grid-column:1 / -1;text-align:center;padding:34px 20px;"><h2 class="card-title">Could not load devices</h2><p class="card-caption" style="margin-top:6px;">${data.detail || "Sign in again and refresh."}</p></article>`;
          return;
        }
        allDevices = data.devices || [];
        applyDeviceFilter();
      } catch (err) {
        grid.innerHTML = `<article class="card" style="grid-column:1 / -1;text-align:center;padding:34px 20px;"><h2 class="card-title">Backend server is not running on port 8000.</h2></article>`;
      }
    }

    // Track whether Save & Add Another was clicked
    const saveAnotherBtn = document.getElementById("saveAddAnotherBtn");
    const saveBtn = document.getElementById("saveDeviceBtn");
    if (saveAnotherBtn) saveAnotherBtn.addEventListener("click", () => { keepFormOpen = true; });
    if (saveBtn) saveBtn.addEventListener("click", () => { keepFormOpen = false; });

    // Submit new ESP32 device and show generated API token
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const selectedOwner = (role === "admin" && ownerSelect) ? ownerSelect.value.trim() : myEmail;
        if (role === "admin" && !selectedOwner) {
          showToast("Please select a user first.");
          if (ownerSelect) ownerSelect.focus();
          return;
        }
        const payload = {
          device_code: document.getElementById("devCode").value.trim().toUpperCase(),
          device_name: document.getElementById("devName").value.trim(),
          street_address: document.getElementById("devStreet").value.trim(),
          suburb: document.getElementById("devSuburb").value.trim(),
          state: document.getElementById("devState").value,
          postcode: document.getElementById("devPostcode").value.trim(),
          owner_email: selectedOwner
        };

        try {
          const res = await fetch(`${API_BASE}/api/devices`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Session-Token": token
            },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) {
            showToast(data.detail || "Could not add device.");
            return;
          }

          if (keepFormOpen) {
            document.getElementById("devCode").value = "";
            document.getElementById("devName").value = "";
            document.getElementById("devCode").focus();
          } else {
            form.reset();
            if (formCard) formCard.style.display = "none";
          }
          showSuccessPopup(
            "Device Added!",
            `Assigned to <strong>${data.owner_name || selectedOwner}</strong>.<br/>Save this API token for <strong>${data.device_code}</strong> in the ESP32 code:<br/><br/><code class="mono" style="word-break:break-all;font-size:0.82rem;background:var(--surface-alt);color:var(--text-primary);padding:6px 10px;border-radius:8px;display:inline-block;">${data.api_token}</code>`,
            keepFormOpen ? "Add Next Device" : "Done",
            ""
          );
          keepFormOpen = false;
          loadDevices();
        } catch (err) {
          showToast("Backend server is not running.");
        }
      });
    }

    loadDevices();
  }

  /* ------------------------------------------------------------------------
     10. Settings Page Controller
     ------------------------------------------------------------------------ */
  function initSettings() {
    const form = document.getElementById("settingsForm");
    if (!form) return;

    const token = localStorage.getItem("fyrax-token") || "";
    let extraRecipients = [];

    // Fill form inputs from a settings object
    function applySettings(cfg) {
      if (cfg.threshold) document.getElementById("thresholdSelect").value = cfg.threshold;
      if (typeof cfg.email_on === "boolean") document.getElementById("toggleEmail").checked = cfg.email_on;
      if (typeof cfg.telegram_on === "boolean") document.getElementById("toggleTelegram").checked = cfg.telegram_on;
      if (typeof cfg.cooldown_on === "boolean") document.getElementById("toggleCooldown").checked = cfg.cooldown_on;
      if (typeof cfg.alert_email === "string") document.getElementById("alertEmail").value = cfg.alert_email;
      if (typeof cfg.telegram_chat_id === "string") document.getElementById("telegramChatId").value = cfg.telegram_chat_id;
      extraRecipients = Array.isArray(cfg.extra_recipients) ? cfg.extra_recipients : [];
      renderExtraRecipients();
    }

    // Load saved alert settings from the backend database
    async function loadSettings() {
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/api/settings`, {
          headers: { "X-Session-Token": token }
        });
        if (!res.ok) return;
        const data = await res.json();
        applySettings(data);
      } catch (err) {
        showToast("Backend server is not running on port 8000.");
      }
    }
    let selectedType = "email";

    const listEl = document.getElementById("extraRecipientsList");
    const addBtn = document.getElementById("addRecipientBtn");
    const panelEl = document.getElementById("addRecipientPanel");
    const inputEl = document.getElementById("newRecipientInput");
    const confirmBtn = document.getElementById("confirmAddRecipient");
    const cancelBtn = document.getElementById("cancelAddRecipient");
    const typeBtns = panelEl ? panelEl.querySelectorAll(".recipient-type-btn") : [];

    function renderExtraRecipients() {
      if (!listEl) return;
      listEl.innerHTML = extraRecipients.map((item, idx) => `
        <div class="extra-recipient-item">
          <div class="extra-recipient-info">
            <span class="tag ${item.type === "telegram" ? "telegram" : ""}">${item.type === "telegram" ? "Telegram" : "Email"}</span>
            <span class="extra-recipient-val ${item.type === "telegram" ? "mono" : ""}">${item.value}</span>
          </div>
          <button type="button" class="recipient-remove-btn" data-index="${idx}" title="Remove recipient" aria-label="Remove recipient">&times;</button>
        </div>
      `).join("");

      listEl.querySelectorAll(".recipient-remove-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.index);
          extraRecipients.splice(i, 1);
          renderExtraRecipients();
          showToast("Recipient removed (click Save to keep)");
        });
      });
    }

    function setChannelType(type) {
      selectedType = type;
      typeBtns.forEach((b) => b.classList.toggle("active", b.dataset.type === type));
      if (inputEl) {
        if (type === "telegram") {
          inputEl.type = "text";
          inputEl.placeholder = "e.g. 9876543210";
          inputEl.classList.add("mono");
        } else {
          inputEl.type = "email";
          inputEl.placeholder = "backup@example.com";
          inputEl.classList.remove("mono");
        }
        inputEl.value = "";
        inputEl.focus();
      }
    }

    if (addBtn && panelEl) {
      addBtn.addEventListener("click", () => {
        const isOpen = panelEl.classList.toggle("open");
        panelEl.setAttribute("aria-hidden", isOpen ? "false" : "true");
        if (isOpen) setChannelType(selectedType);
      });
    }

    typeBtns.forEach((btn) => {
      btn.addEventListener("click", () => setChannelType(btn.dataset.type));
    });

    if (cancelBtn && panelEl) {
      cancelBtn.addEventListener("click", () => {
        panelEl.classList.remove("open");
        panelEl.setAttribute("aria-hidden", "true");
        if (inputEl) inputEl.value = "";
      });
    }

    if (confirmBtn && inputEl) {
      confirmBtn.addEventListener("click", () => {
        const val = inputEl.value.trim();
        if (!val) {
          showToast(selectedType === "email" ? "Please enter an email address" : "Please enter a Telegram Chat ID");
          inputEl.focus();
          return;
        }
        if (selectedType === "email" && !val.includes("@")) {
          showToast("Please enter a valid email address");
          inputEl.focus();
          return;
        }
        const exists = extraRecipients.some((r) => r.type === selectedType && r.value.toLowerCase() === val.toLowerCase());
        if (exists) {
          showToast("That recipient is already added");
          return;
        }
        extraRecipients.push({ type: selectedType, value: val });
        renderExtraRecipients();
        inputEl.value = "";
        panelEl.classList.remove("open");
        panelEl.setAttribute("aria-hidden", "true");
        showToast((selectedType === "email" ? "Email" : "Telegram") + " recipient added");
      });
    }

    loadSettings();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!token) {
        showToast("Please sign in to save settings.");
        return;
      }
      const payload = {
        threshold: document.getElementById("thresholdSelect").value,
        email_on: document.getElementById("toggleEmail").checked,
        telegram_on: document.getElementById("toggleTelegram").checked,
        cooldown_on: document.getElementById("toggleCooldown").checked,
        alert_email: document.getElementById("alertEmail").value.trim(),
        telegram_chat_id: document.getElementById("telegramChatId").value.trim(),
        extra_recipients: extraRecipients
      };
      try {
        const res = await fetch(`${API_BASE}/api/settings`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Session-Token": token
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.detail || "Could not save settings.");
          return;
        }
        applySettings(data.settings || payload);
        showToast("Alert settings saved to database");
      } catch (err) {
        showToast("Backend server is not running on port 8000.");
      }
    });

    // 1-click Telegram connect buttons
    const connectTgBtn = document.getElementById("connectTelegramBtn");
    const syncTgBtn = document.getElementById("syncTelegramBtn");
    const testTgBtn = document.getElementById("testTelegramBtn");
    const hintTgEl = document.getElementById("telegramConnectHint");

    if (connectTgBtn) {
      connectTgBtn.addEventListener("click", async () => {
        if (!token) {
          showToast("Please sign in first.");
          return;
        }
        try {
          const res = await fetch(`${API_BASE}/api/settings/telegram-connect-link`, {
            headers: { "X-Session-Token": token }
          });
          const data = await res.json();
          if (!res.ok) {
            showToast(data.detail || "Telegram bot is not configured yet.");
            return;
          }
          window.open(data.deep_link, "_blank", "noopener");
          if (hintTgEl) {
            hintTgEl.textContent = `Opened @${data.bot_username}. Press Start in Telegram, then click Check connection.`;
          }
        } catch (err) {
          showToast("Backend server is not running on port 8000.");
        }
      });
    }

    if (syncTgBtn) {
      syncTgBtn.addEventListener("click", async () => {
        if (!token) {
          showToast("Please sign in first.");
          return;
        }
        try {
          const res = await fetch(`${API_BASE}/api/settings/telegram-sync`, {
            method: "POST",
            headers: { "X-Session-Token": token }
          });
          const data = await res.json();
          if (!res.ok) {
            showToast(data.detail || "Could not find Start message yet.");
            return;
          }
          if (data.settings) applySettings(data.settings);
          if (hintTgEl) {
            hintTgEl.textContent = `Connected! Chat ID ${data.telegram_chat_id} saved to database.`;
          }
          showToast("Telegram connected and saved!");
        } catch (err) {
          showToast("Backend server is not running on port 8000.");
        }
      });
    }

    if (testTgBtn) {
      testTgBtn.addEventListener("click", async () => {
        if (!token) {
          showToast("Please sign in first.");
          return;
        }
        try {
          const res = await fetch(`${API_BASE}/api/settings/test-telegram`, {
            method: "POST",
            headers: { "X-Session-Token": token }
          });
          const data = await res.json();
          if (!res.ok) {
            showToast(data.detail || "Could not send test message.");
            return;
          }
          showToast("Test Telegram message sent!");
        } catch (err) {
          showToast("Backend server is not running on port 8000.");
        }
      });
    }

    // Send test email button using Gmail SMTP backend endpoint
    const testEmailBtn = document.getElementById("testEmailBtn");
    const emailHintEl = document.getElementById("emailTestHint");
    if (testEmailBtn) {
      testEmailBtn.addEventListener("click", async () => {
        if (!token) {
          showToast("Please sign in first.");
          return;
        }
        testEmailBtn.disabled = true;
        const originalLabel = testEmailBtn.textContent;
        testEmailBtn.textContent = "Sending...";
        try {
          const res = await fetch(`${API_BASE}/api/settings/test-email`, {
            method: "POST",
            headers: { "X-Session-Token": token }
          });
          const data = await res.json();
          if (!res.ok) {
            const errMsg = data.detail || "Could not send test email.";
            if (emailHintEl) emailHintEl.textContent = errMsg;
            showToast(errMsg);
            return;
          }
          if (emailHintEl) emailHintEl.textContent = data.message || "Verification email sent.";
          showToast(data.message || "Test email sent!");
        } catch (err) {
          showToast("Backend server is not running on port 8000.");
        } finally {
          testEmailBtn.disabled = false;
          testEmailBtn.textContent = originalLabel;
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     11. Admin Page Controller
     ------------------------------------------------------------------------ */
  function initAdmin() {
    const tbody = document.getElementById("adminUsersBody");
    if (!tbody) return;

    const searchInput = document.getElementById("adminSearchInput");
    const token = localStorage.getItem("fyrax-token") || "";
    let allUsers = [];

    // Update top KPI cards using the full user list
    function updateStats(users) {
      const total = users.length;
      const active = users.filter((u) => u.is_active).length;
      const devicesSum = users.reduce((s, u) => s + (u.devices || 0), 0);
      const admins = users.filter((u) => u.role === "admin").length;

      document.getElementById("statTotalUsers").textContent = total;
      document.getElementById("statActiveUsers").textContent = active;
      document.getElementById("statDevicesReg").textContent = devicesSum;
      document.getElementById("statAdmins").textContent = admins;
    }

    // Render filtered rows and bind role/status actions
    function renderRows(list) {
      if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px;">No matching users found.</td></tr>`;
        return;
      }

      tbody.innerHTML = list.map((u) => `
        <tr>
          <td style="font-weight:700;">${u.full_name}</td>
          <td class="mono" style="font-size:0.83rem;">${u.email}</td>
          <td class="mono" style="font-size:0.83rem;">${u.phone}</td>
          <td>${u.location}</td>
          <td class="mono">${u.devices}</td>
          <td>
            ${u.role === "admin"
              ? `<span class="tag violet">Admin</span>`
              : `<span class="tag neutral">User</span>`}
            ${!u.is_active ? `<span class="risk-pill risk-high" style="margin-left:6px;">Disabled</span>` : ""}
          </td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-violet" data-action="role" data-id="${u.id}">
                ${u.role === "admin" ? "Set user" : "Make admin"}
              </button>
              <button type="button" class="btn btn-sm ${u.is_active ? "btn-danger-soft" : "btn-success-soft"}" data-action="status" data-id="${u.id}">
                ${u.is_active ? "Disable" : "Enable"}
              </button>
            </div>
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = Number(btn.dataset.id);
          const user = allUsers.find((x) => x.id === id);
          if (!user) return;

          try {
            if (btn.dataset.action === "role") {
              const nextRole = user.role === "admin" ? "user" : "admin";
              const res = await fetch(`${API_BASE}/api/admin/users/${id}/role`, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "X-Session-Token": token
                },
                body: JSON.stringify({ role: nextRole })
              });
              const data = await res.json();
              if (!res.ok) {
                showToast(data.detail || "Role update failed.");
                return;
              }
              user.role = data.role;
              showToast(`${user.full_name} is now ${data.role}`);
            } else {
              const nextActive = !user.is_active;
              const res = await fetch(`${API_BASE}/api/admin/users/${id}/status`, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "X-Session-Token": token
                },
                body: JSON.stringify({ is_active: nextActive })
              });
              const data = await res.json();
              if (!res.ok) {
                showToast(data.detail || "Status update failed.");
                return;
              }
              user.is_active = data.is_active;
              showToast(`${user.full_name} ${data.is_active ? "enabled" : "disabled"}`);
            }
            updateStats(allUsers);
            applyFilter();
          } catch (err) {
            showToast("Backend server is not running on port 8000.");
          }
        });
      });
    }

    // Render devices grouped under each user name heading
    function renderDevicesByUser(list) {
      const container = document.getElementById("adminDevicesByUser");
      if (!container) return;
      if (!list.length) {
        container.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:16px;">No matching users found.</p>`;
        return;
      }
      container.innerHTML = list.map((u) => {
        const devList = Array.isArray(u.device_list) ? u.device_list : [];
        const countLabel = `${devList.length} ${devList.length === 1 ? "device" : "devices"}`;
        const itemsHtml = devList.length
          ? devList.map((d) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--surface-alt);border:1px solid var(--border);">
                <div>
                  <strong style="font-size:0.93rem;">${d.device_name}</strong>
                  <span class="mono" style="font-size:0.8rem;color:var(--text-muted);margin-left:8px;">${d.device_code}</span>
                </div>
                <span style="font-size:0.82rem;color:var(--text-muted);">${d.address}</span>
              </div>
            `).join("")
          : `<p style="font-size:0.85rem;color:var(--text-muted);margin:0;">No devices added yet.</p>`;
        return `
          <div style="border:1px solid var(--border, #E2E8F0);border-radius:14px;padding:14px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <h3 style="margin:0;font-size:1rem;font-weight:700;">${u.full_name}</h3>
                <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">${u.email}</span>
              </div>
              <span class="tag ${devList.length ? "" : "neutral"} mono">${countLabel}</span>
            </div>
            <div style="display:grid;gap:8px;">${itemsHtml}</div>
          </div>
        `;
      }).join("");
    }

    function applyFilter() {
      const term = searchInput ? searchInput.value.trim().toLowerCase() : "";
      if (!term) {
        renderRows(allUsers);
        renderDevicesByUser(allUsers);
        return;
      }
      const filtered = allUsers.filter((u) => {
        const text = `${u.full_name} ${u.email} ${u.phone} ${u.location}`.toLowerCase();
        return text.includes(term);
      });
      renderRows(filtered);
      renderDevicesByUser(filtered);
    }

    async function loadUsers() {
      try {
        const res = await fetch(`${API_BASE}/api/admin/users`, {
          headers: { "X-Session-Token": token }
        });
        const data = await res.json();
        if (!res.ok) {
          tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px;">${data.detail || "Could not load users."}</td></tr>`;
          return;
        }
        allUsers = data.users || [];
        updateStats(allUsers);
        applyFilter();
      } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px;">Backend server is not running on port 8000.</td></tr>`;
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    loadUsers();
  }

  /* ------------------------------------------------------------------------
     12. Auth Form Handlers
     ------------------------------------------------------------------------ */
  function initAuth() {
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      const roleSwitch = document.getElementById("loginRoleSwitch");
      const loginEmail = document.getElementById("loginEmail");
      const loginPassword = document.getElementById("loginPassword");
      const loginError = document.getElementById("loginPasswordError");

      const clearLoginError = () => {
        if (loginPassword) loginPassword.classList.remove("input-error");
        if (loginError) loginError.textContent = "";
      };

      const showLoginError = (msg) => {
        if (loginPassword) {
          loginPassword.classList.add("input-error");
          loginPassword.focus();
        }
        if (loginError) loginError.textContent = msg;
      };

      if (loginPassword) loginPassword.addEventListener("input", clearLoginError);
      if (loginEmail) loginEmail.addEventListener("input", clearLoginError);

      let selectedRole = "admin";
      if (roleSwitch) {
        const roleBtns = roleSwitch.querySelectorAll(".role-btn");
        roleBtns.forEach((btn) => {
          btn.addEventListener("click", () => {
            selectedRole = btn.dataset.role;
            clearLoginError();
            roleBtns.forEach((b) => {
              const active = b === btn;
              b.classList.toggle("active", active);
              b.setAttribute("aria-selected", String(active));
            });
            if (loginEmail) {
              loginEmail.placeholder = selectedRole === "admin" ? "example@fyrax.lk" : "you@example.com";
            }
          });
        });
      }
      // Send login credentials to FastAPI backend with strict role check
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearLoginError();
        const email = loginEmail ? loginEmail.value.trim().toLowerCase() : "";
        const password = loginPassword ? loginPassword.value : "";

        if (!email || !password) {
          showLoginError("Please enter both email and password.");
          return;
        }

        try {
          const res = await fetch(`${API_BASE}/api/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
          });
          const data = await res.json();

          if (!res.ok) {
            const msg = res.status === 401
              ? "Your password is incorrect or email was not found."
              : (data.detail || "Sign in failed.");
            showLoginError(msg);
            return;
          }

          // Strict Admin tab check: block regular users from Admin sign-in
          const accountRole = data.role || "user";
          if (selectedRole === "admin" && accountRole !== "admin") {
            showLoginError("This account does not have Admin access.");
            return;
          }

          localStorage.setItem("fyrax-token", data.token);
          localStorage.setItem("fyrax-role", accountRole);
          localStorage.setItem("fyrax-user-email", email);
          localStorage.setItem("fyrax-user-name", data.full_name || "");
          window.location.href = selectedRole === "admin" ? "admin.html" : "dashboard.html";
        } catch (err) {
          showToast("Backend server is not running on port 8000.");
        }
      });
    }

    const regForm = document.getElementById("registerForm");
    if (regForm) {
      // Auto-update postcode and suburb example when Australian state changes
      const stateSelect = document.getElementById("regState");
      const postcodeInput = document.getElementById("regPostcode");
      const suburbInput = document.getElementById("regSuburb");
      const STATE_DEFAULTS = {
        VIC: { postcode: "3000", suburb: "Melbourne" },
        NSW: { postcode: "2000", suburb: "Sydney" },
        QLD: { postcode: "4000", suburb: "Brisbane" },
        WA: { postcode: "6000", suburb: "Perth" },
        SA: { postcode: "5000", suburb: "Adelaide" },
        TAS: { postcode: "7000", suburb: "Hobart" },
        ACT: { postcode: "2600", suburb: "Canberra" },
        NT: { postcode: "0800", suburb: "Darwin" }
      };
      if (stateSelect && postcodeInput) {
        const syncStateFields = () => {
          const info = STATE_DEFAULTS[stateSelect.value];
          if (!info) return;
          postcodeInput.value = info.postcode;
          postcodeInput.placeholder = info.postcode;
          if (suburbInput) suburbInput.placeholder = info.suburb;
        };
        stateSelect.addEventListener("change", syncStateFields);
        syncStateFields();
      }

      // Send registration form data to FastAPI backend
      regForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pw = document.getElementById("regPassword").value;
        const cpw = document.getElementById("regConfirmPassword").value;
        if (pw !== cpw) {
          showToast("Passwords do not match. Try again.");
          return;
        }

        const payload = {
          full_name: document.getElementById("regName").value.trim(),
          phone: document.getElementById("regPhone").value.trim(),
          email: document.getElementById("regEmail").value.trim().toLowerCase(),
          street_address: document.getElementById("regStreet").value.trim(),
          suburb: document.getElementById("regSuburb").value.trim(),
          state: document.getElementById("regState").value,
          postcode: document.getElementById("regPostcode").value.trim(),
          password: pw
        };

        try {
          const res = await fetch(`${API_BASE}/api/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await res.json();

          if (!res.ok) {
            showToast(data.detail || "Registration failed.");
            return;
          }

          showSuccessPopup(
            "Account Created!",
            "Registration was successful. Sign in to access the dashboard.",
            "Continue to sign in",
            "index.html"
          );
        } catch (err) {
          showToast("Backend server is not running on port 8000.");
        }
      });
    }

    // Password show/hide buttons
    document.querySelectorAll(".pw-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.classList.toggle("shown", show);
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      });
    });
  }

  /* ------------------------------------------------------------------------
     13. Initialize Everything on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    // Redirect to login if session token is missing on protected pages
    const isAuthPage = /(index|register)\.html$/i.test(window.location.pathname) || window.location.pathname.endsWith("/");
    if (!isAuthPage && !localStorage.getItem("fyrax-token")) {
      window.location.replace("index.html");
      return;
    }

    // Role-based access control: hide Admin link & block admin.html for Users
    const currentRole = localStorage.getItem("fyrax-role") || "user";
    const isAdminUser = currentRole === "admin";
    document.documentElement.setAttribute("data-role", isAdminUser ? "admin" : "user");
    const isAdminPage = /admin\.html$/i.test(window.location.pathname);

    if (!isAdminUser) {
      document.querySelectorAll('.admin-link, a[href="admin.html"]').forEach((el) => {
        el.style.display = "none";
      });
      if (isAdminPage) {
        window.location.replace("dashboard.html");
        return;
      }
    }

    // Theme toggle button injection (if not already present)
    if (!document.getElementById("themeToggle")) {
      const btn = document.createElement("button");
      btn.id = "themeToggle";
      btn.type = "button";
      btn.className = "theme-toggle";
      document.body.appendChild(btn);
    }
    applyTheme(getPreferredTheme());
    document.getElementById("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });

    // Mobile nav toggle
    const menuBtn = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    // Show Welcome Fyrax launch splash only on mobile or installed PWA
    const splash = document.getElementById("fyraxSplash");
    if (splash) {
      const isMobileOrPwa =
        window.matchMedia("(max-width: 880px)").matches ||
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;
      if (!isMobileOrPwa || sessionStorage.getItem("fyrax-splash-shown") === "1") {
        splash.classList.add("hidden");
      } else {
        sessionStorage.setItem("fyrax-splash-shown", "1");
        setTimeout(() => splash.classList.add("hidden"), 1100);
      }
    }

    // Boot page-specific controllers
    initAuth();
    initDashboard();
    initReadings();
    initAlerts();
    initDevices();
    initSettings();
    initAdmin();
    initLiveNotifications();

    // Register Service Worker for PWA installability (HTTP/HTTPS only)
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  });

  /* ------------------------------------------------------------------------
     12. Live In-App & Browser/PWA Alert Notifications
     ------------------------------------------------------------------------ */
  const APP_NOTIF_KEY = "fyrax-app-notif-enabled";
  const LAST_ALERT_ID_KEY = "fyrax-last-alert-id";

  function isAppNotifEnabled() {
    return localStorage.getItem(APP_NOTIF_KEY) !== "0";
  }

  let activeAlarmTimer = null;

  function stopAlertAlarm() {
    if (activeAlarmTimer) {
      clearInterval(activeAlarmTimer);
      activeAlarmTimer = null;
    }
    if (navigator.vibrate) {
      try { navigator.vibrate(0); } catch (e) {}
    }
  }

  function playAlertTone(riskLevel) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (riskLevel === "High") {
        // Two-tone fire alarm siren sweep
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(660, now + 0.22);
        osc.frequency.setValueAtTime(880, now + 0.44);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        osc.start(now);
        osc.stop(now + 0.75);
        setTimeout(() => ctx.close(), 850);
      } else {
        // Gentler reminder chime for medium alerts
        osc.type = "sine";
        osc.frequency.setValueAtTime(640, now);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.38);
        setTimeout(() => ctx.close(), 450);
      }
    } catch (e) {}
  }

  function startAlertAlarm(riskLevel) {
    stopAlertAlarm();
    const isHigh = riskLevel === "High";
    const intervalMs = isHigh ? 2200 : 4000;
    const pulse = () => {
      playAlertTone(riskLevel);
      if (navigator.vibrate) {
        try { navigator.vibrate(isHigh ? [280, 120, 280] : [180]); } catch (e) {}
      }
    };
    pulse();
    activeAlarmTimer = setInterval(pulse, intervalMs);
  }

  function showInAppAlertBanner(alertItem) {
    const oldBanner = document.querySelector(".fyrax-alert-banner");
    if (oldBanner) oldBanner.remove();

    const risk = String(alertItem.risk_level || "High");
    const isAlarming = risk === "High" || risk === "Medium";
    const riskClass = risk === "Medium" ? "risk-medium" : risk === "Low" ? "risk-low" : "is-alarming";
    const banner = document.createElement("div");
    banner.className = `fyrax-alert-banner ${riskClass}`;
    banner.setAttribute("role", "alert");
    banner.innerHTML = `
      <div class="fyrax-alert-banner-body">
        <div class="fyrax-alert-banner-title">${risk} Fire Risk — ${alertItem.device_name || "Fyrax Device"}</div>
        <div class="fyrax-alert-banner-desc">${alertItem.reason || "New fire risk alert detected."}</div>
      </div>
      <div class="fyrax-alert-banner-actions">
        ${isAlarming ? `<button type="button" class="fyrax-alert-banner-stop">Stop</button>` : ""}
        <a class="fyrax-alert-banner-link" href="alerts.html">View</a>
        <button type="button" class="fyrax-alert-banner-close" aria-label="Close alert">&times;</button>
      </div>
    `;
    const dismiss = () => {
      stopAlertAlarm();
      if (banner.parentNode) banner.remove();
    };
    const stopBtn = banner.querySelector(".fyrax-alert-banner-stop");
    if (stopBtn) stopBtn.addEventListener("click", dismiss);
    banner.querySelector(".fyrax-alert-banner-link").addEventListener("click", stopAlertAlarm);
    banner.querySelector(".fyrax-alert-banner-close").addEventListener("click", dismiss);
    document.body.appendChild(banner);
    if (!isAlarming) {
      setTimeout(dismiss, 9000);
    }
  }

  async function showDeviceNotification(alertItem) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const isHigh = String(alertItem.risk_level || "High") === "High";
    const title = `Fyrax ${alertItem.risk_level || "High"} Fire Alert`;
    const options = {
      body: `${alertItem.device_name || "Device"}: ${alertItem.reason || "Check Alerts page."}`,
      icon: "./icons/logo-mark.svg",
      badge: "./icons/logo-mark.svg",
      tag: `fyrax-alert-${alertItem.id || "test"}`,
      renotify: true,
      requireInteraction: isHigh,
      vibrate: isHigh ? [280, 120, 280, 120, 280] : [180],
      data: { url: "./alerts.html" }
    };
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(title, options);
          return;
        }
      }
      new Notification(title, options);
    } catch (e) {}
  }

  function triggerAppAlert(alertItem) {
    showInAppAlertBanner(alertItem);
    if (alertItem.risk_level === "High" || alertItem.risk_level === "Medium") {
      startAlertAlarm(alertItem.risk_level);
    }
    showDeviceNotification(alertItem);
  }

  function initLiveNotifications() {
    // Wire Settings controls when on settings.html
    const toggleEl = document.getElementById("toggleAppNotif");
    const enableBtn = document.getElementById("enableAppNotifBtn");
    const testBtn = document.getElementById("testAppNotifBtn");
    const statusEl = document.getElementById("appNotifStatus");

    function updateNotifStatus() {
      if (!statusEl) return;
      if (!("Notification" in window)) {
        statusEl.textContent = "In-app banners are active. Browser popups are not supported on this device.";
        return;
      }
      if (Notification.permission === "granted") {
        statusEl.textContent = isAppNotifEnabled() ? "App & device notifications are enabled." : "Notifications are paused.";
      } else if (Notification.permission === "denied") {
        statusEl.textContent = "Device popups are blocked in browser settings. In-app banners still work.";
      } else {
        statusEl.textContent = "Click Enable notifications to allow phone/PC alert popups.";
      }
    }

    if (toggleEl) {
      toggleEl.checked = isAppNotifEnabled();
      toggleEl.addEventListener("change", () => {
        localStorage.setItem(APP_NOTIF_KEY, toggleEl.checked ? "1" : "0");
        updateNotifStatus();
        showToast(toggleEl.checked ? "In-app notifications enabled" : "In-app notifications paused");
      });
    }

    if (enableBtn) {
      enableBtn.addEventListener("click", async () => {
        if (!("Notification" in window)) {
          showToast("This browser does not support device popups.");
          return;
        }
        const perm = await Notification.requestPermission();
        localStorage.setItem(APP_NOTIF_KEY, "1");
        if (toggleEl) toggleEl.checked = true;
        updateNotifStatus();
        showToast(perm === "granted" ? "Notifications enabled!" : "Permission not granted.");
      });
    }

    const isAdminUser = (localStorage.getItem("fyrax-role") || "user").toLowerCase() === "admin";
    const adminTestBtn = document.getElementById("adminTestNotifBtn");

    // Restrict test notification buttons strictly to admin accounts
    if (!isAdminUser) {
      document.querySelectorAll('[data-admin-only="true"]').forEach((el) => {
        el.style.display = "none";
      });
    }

    async function runAdminTestNotification() {
      if (!isAdminUser) return;
      if ("Notification" in window && Notification.permission === "default") {
        await Notification.requestPermission();
      }
      triggerAppAlert({
        id: `test-${Date.now()}`,
        risk_level: "High",
        device_name: "Fyrax Alert Check",
        reason: "Live mobile & web notification test succeeded."
      });
      updateNotifStatus();
    }

    if (testBtn && isAdminUser) {
      testBtn.addEventListener("click", runAdminTestNotification);
    }
    if (adminTestBtn && isAdminUser) {
      adminTestBtn.addEventListener("click", runAdminTestNotification);
    }

    updateNotifStatus();

    // Poll backend alerts only on signed-in pages
    const token = localStorage.getItem("fyrax-token") || "";
    const isAuthPage = /(^|\/)(index|register)\.html$/i.test(window.location.pathname) || window.location.pathname.endsWith("/");
    if (!token || isAuthPage) return;

    async function checkForNewAlerts() {
      if (!isAppNotifEnabled()) return;
      try {
        const res = await fetch(`${API_BASE}/api/alerts?limit=5`, {
          headers: { "X-Session-Token": token }
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = data.alerts || [];
        if (items.length === 0) return;

        const latest = items[0];
        const latestId = Number(latest.id);
        const savedRaw = localStorage.getItem(LAST_ALERT_ID_KEY);
        if (!savedRaw) {
          localStorage.setItem(LAST_ALERT_ID_KEY, String(latestId));
          return;
        }
        const lastSeenId = Number(savedRaw);
        if (latestId > lastSeenId) {
          localStorage.setItem(LAST_ALERT_ID_KEY, String(latestId));
          triggerAppAlert(latest);
        }
      } catch (e) {}
    }

    checkForNewAlerts();
    setInterval(checkForNewAlerts, 8000);
  }
})();
