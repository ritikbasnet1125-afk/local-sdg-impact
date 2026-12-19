

const STORAGE_KEYS = {
  theme: "cw_theme",
  recent: "cw_recent",
  favourites: "cw_favourites",
  userRecords: "cw_user_records"
};

const CONDITION_ICONS = {
  "Clear sky": "☀️",
  "Mostly clear": "🌤️",
  "Partly cloudy": "⛅",
  "Overcast": "☁️",
  "Fog": "🌫️",
  "Light rain": "🌧️"
};

let allRecords = [];
let currentCity = "Kathmandu";
let currentPastDays = [];
let selectedHistoryDate = null;
let showFavsOnly = false;

const body = document.body;
const themeBtn = document.getElementById("theme-toggle");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const myLocBtn = document.getElementById("my-location-btn");
const messageEl = document.getElementById("message");
const recentList = document.getElementById("recent-list");
const placeEl = document.getElementById("searched-place");
const tipText = document.getElementById("tip-text");
const unitRadios = document.querySelectorAll('input[name="unit"]');

const historyPlaceEl = document.getElementById("history-place");
const historySubtitleEl = document.getElementById("history-subtitle");
const historyDateInput = document.getElementById("history-date-input");
const prevDateBtn = document.getElementById("prev-date-btn");
const nextDateBtn = document.getElementById("next-date-btn");
const historyCardHeading = document.getElementById("history-card-heading");
const avgMaxEl = document.getElementById("avg-max");
const avgMinEl = document.getElementById("avg-min");
const avgHumidityEl = document.getElementById("avg-humidity");
const rainyDaysEl = document.getElementById("rainy-days");


const filterSearch = document.getElementById("filter-search");
const filterCity = document.getElementById("filter-city");
const filterCondition = document.getElementById("filter-condition");
const sortBySelect = document.getElementById("sort-by");
const favFilterBtn = document.getElementById("fav-filter-btn");
const copyLinkBtn = document.getElementById("copy-link-btn");
const recordsGrid = document.getElementById("records-grid");
const recordsEmpty = document.getElementById("records-empty");
const expCountEl = document.getElementById("exp-count");
const expAvgMaxEl = document.getElementById("exp-avg-max");
const expTotalRainEl = document.getElementById("exp-total-rain");
const expFavCountEl = document.getElementById("exp-fav-count");

const recordForm = document.getElementById("record-form");
const formSuccess = document.getElementById("form-success");

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    
  }
};

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  body.classList.toggle("dark", isDark);
  themeBtn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
  themeBtn.setAttribute("aria-pressed", String(isDark));
};

themeBtn.addEventListener("click", () => {
  const next = body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  writeStorage(STORAGE_KEYS.theme, next);
});

applyTheme(readStorage(STORAGE_KEYS.theme, "light"));

const showMessage = (text) => {
  messageEl.textContent = text;
};

const getUnit = () => {
  const checked = document.querySelector('input[name="unit"]:checked');
  return checked ? checked.value : "celsius";
};

const formatTemp = (celsius) => {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "--";
  return getUnit() === "fahrenheit"
    ? `${Math.round((celsius * 9) / 5 + 32)}°F`
    : `${Math.round(celsius)}°C`;
};

const formatReadableDate = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
};

const getCities = () => [...new Set(allRecords.map((r) => r.city))].sort();

const getCityDays = (cityName) =>
  allRecords
    .filter((r) => r.city.toLowerCase() === cityName.toLowerCase())
    .sort((a, b) => a.date.localeCompare(b.date));

const getTodayIndex = (days) => {
  const todayStr = new Date().toLocaleDateString("en-CA");
  const idx = days.findIndex((d) => d.date === todayStr);
  if (idx !== -1) return idx;
  const fallback = days.findIndex((d) => d.date === "2026-12-18");
  return fallback !== -1 ? fallback : Math.floor(days.length / 2);
};

const computeSummary = (list) => {
  if (list.length === 0) {
    return { count: 0, avgMax: null, avgMin: null, avgHumidity: null, totalRain: 0, rainyDays: 0 };
  }
  const totals = list.reduce(
    (acc, { tempMax, tempMin, humidity, rainMm }) => ({
      sumMax: acc.sumMax + tempMax,
      sumMin: acc.sumMin + tempMin,
      sumHum: acc.sumHum + humidity,
      totalRain: acc.totalRain + rainMm,
      rainyDays: acc.rainyDays + (rainMm > 0 ? 1 : 0)
    }),
    { sumMax: 0, sumMin: 0, sumHum: 0, totalRain: 0, rainyDays: 0 }
  );

  return {
    count: list.length,
    avgMax: totals.sumMax / list.length,
    avgMin: totals.sumMin / list.length,
    avgHumidity: Math.round(totals.sumHum / list.length),
    totalRain: totals.totalRain,
    rainyDays: totals.rainyDays
  };
};

const fillCard = (id, day) => {
  const card = document.getElementById(id);
  if (!day) {
    card.querySelector(".date").textContent = "Date: no data";
    card.querySelector(".icon").textContent = "❓";
    card.querySelector(".temp").textContent = "Temp: --";
    card.querySelector(".condition").textContent = "Condition: --";
    card.querySelector(".humidity").textContent = "Humidity: -- %";
    card.querySelector(".wind").textContent = "Wind: -- km/h";
    card.querySelector(".rain").textContent = "Rain: --";
    return;
  }
  const { date, icon, tempMin, tempMax, condition, humidity, windMax, rainChance, rainMm } = day;
  card.querySelector(".date").textContent = `Date: ${date}`;
  card.querySelector(".icon").textContent = icon;
  card.querySelector(".temp").textContent = `Temp: ${formatTemp(tempMin)} to ${formatTemp(tempMax)}`;
  card.querySelector(".condition").textContent = `Condition: ${condition}`;
  card.querySelector(".humidity").textContent = `Humidity: ${humidity} %`;
  card.querySelector(".wind").textContent = `Wind: ${windMax} km/h`;
  card.querySelector(".rain").textContent =
    `Rain: ${rainChance === null ? "n/a" : `${rainChance} %`} (${rainMm.toFixed(1)} mm)`;
};

const makeTip = (today) => {
  if (!today) return "No tip available.";
  const { rainChance, rainMm, tempMax, tempMin, windMax } = today;
  if (rainChance >= 50 || rainMm >= 2) return "Rain is likely today — carry an umbrella ☔";
  if (tempMax >= 30) return "It's hot — drink plenty of water 💧";
  if (tempMin <= 5) return "Cold morning — wear warm clothes 🧥";
  if (windMax >= 30) return "Strong wind expected today 🌬️";
  return "Pleasant weather — enjoy your day 🙂";
};

const renderSelectedHistoryCard = (dateStr) => {
  const idx = currentPastDays.findIndex((d) => d.date === dateStr);
  if (idx === -1) {
    historyCardHeading.textContent = "No Data";
    fillCard("card-history", null);
    prevDateBtn.disabled = true;
    nextDateBtn.disabled = true;
    return;
  }
  selectedHistoryDate = dateStr;
  historyDateInput.value = dateStr;
  const day = currentPastDays[idx];
  historyCardHeading.textContent = formatReadableDate(day.date);
  fillCard("card-history", day);
  prevDateBtn.disabled = idx <= 0;
  nextDateBtn.disabled = idx >= currentPastDays.length - 1;
};

const showHistory = (cityName, days, todayIndex) => {
  const start = Math.max(0, todayIndex - 15);
  currentPastDays = days.slice(start, todayIndex);
  historyPlaceEl.textContent = `${cityName}, Nepal`;

  if (currentPastDays.length === 0) {
    historySubtitleEl.textContent = "No historical data available prior to today.";
    avgMaxEl.textContent = "--";
    avgMinEl.textContent = "--";
    avgHumidityEl.textContent = "--";
    rainyDaysEl.textContent = "--";
    historyDateInput.disabled = true;
    renderSelectedHistoryCard(null);
    return;
  }

  const minDate = currentPastDays[0].date;
  const maxDate = currentPastDays[currentPastDays.length - 1].date;
  historySubtitleEl.textContent =
    `Select any date from ${minDate} to ${maxDate} (${currentPastDays.length} days prior to ${days[todayIndex].date})`;

  const summary = computeSummary(currentPastDays);
  avgMaxEl.textContent = formatTemp(summary.avgMax);
  avgMinEl.textContent = formatTemp(summary.avgMin);
  avgHumidityEl.textContent = `${summary.avgHumidity} %`;
  rainyDaysEl.textContent = `${summary.rainyDays} ${summary.rainyDays === 1 ? "day" : "days"}`;

  historyDateInput.disabled = false;
  historyDateInput.min = minDate;
  historyDateInput.max = maxDate;

  const stillValid = currentPastDays.some((d) => d.date === selectedHistoryDate);
  renderSelectedHistoryCard(stillValid ? selectedHistoryDate : maxDate);
};

const showReport = (cityName) => {
  const days = getCityDays(cityName);
  if (days.length === 0) {
    showMessage(`City not found. Try: ${getCities().join(", ")}`);
    return;
  }
  const i = getTodayIndex(days);
  currentCity = days[0].city;
  placeEl.textContent = `${currentCity}, Nepal`;
  fillCard("card-yesterday", days[i - 1]);
  fillCard("card-today", days[i]);
  fillCard("card-tomorrow", days[i + 1]);
  tipText.textContent = makeTip(days[i]);
  showHistory(currentCity, days, i);
  addRecent(currentCity);
};

const drawRecent = () => {
  const list = readStorage(STORAGE_KEYS.recent, []);
  recentList.innerHTML = list
    .map((name) => `<li><button type="button" data-city="${name}">${name}</button></li>`)
    .join("");
};

const addRecent = (name) => {
  const prev = readStorage(STORAGE_KEYS.recent, []);
  const next = [name, ...prev.filter((n) => n !== name)].slice(0, 5);
  writeStorage(STORAGE_KEYS.recent, next);
  drawRecent();
};

recentList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-city]");
  if (!btn) return;
  cityInput.value = btn.dataset.city;
  handleCitySearch();
});

const populateFilterDropdowns = () => {
  const savedCity = filterCity.value;
  const savedCond = filterCondition.value;

  const cities = getCities();
  const conditions = [...new Set(allRecords.map((r) => r.condition))].sort();

  filterCity.innerHTML = `<option value="all">All Cities</option>` +
    cities.map((c) => `<option value="${c}">${c}</option>`).join("");

  filterCondition.innerHTML = `<option value="all">All Conditions</option>` +
    conditions.map((c) => `<option value="${c}">${c}</option>`).join("");

  if (cities.includes(savedCity)) filterCity.value = savedCity;
  if (conditions.includes(savedCond)) filterCondition.value = savedCond;
};

const getFilteredRecords = () => {
  const query = filterSearch.value.trim().toLowerCase();
  const cityVal = filterCity.value;
  const condVal = filterCondition.value;
  const favs = readStorage(STORAGE_KEYS.favourites, []);

  const filtered = allRecords.filter((rec) => {
    const matchesQuery =
      !query ||
      rec.city.toLowerCase().includes(query) ||
      rec.date.toLowerCase().includes(query) ||
      rec.condition.toLowerCase().includes(query);
    const matchesCity = cityVal === "all" || rec.city === cityVal;
    const matchesCond = condVal === "all" || rec.condition === condVal;
    const matchesFav = !showFavsOnly || favs.includes(rec.id);
    return matchesQuery && matchesCity && matchesCond && matchesFav;
  });

  const [field, dir] = sortBySelect.value.split("-");
  return [...filtered].sort((a, b) => {
    const factor = dir === "asc" ? 1 : -1;
    if (field === "date") return a.date.localeCompare(b.date) * factor;
    return (a[field] - b[field]) * factor;
  });
};

const renderExplorer = () => {
  const list = getFilteredRecords();
  const favs = readStorage(STORAGE_KEYS.favourites, []);
  const summary = computeSummary(list);

  expCountEl.textContent = summary.count;
  expAvgMaxEl.textContent = summary.count > 0 ? formatTemp(summary.avgMax) : "--";
  expTotalRainEl.textContent = `${summary.totalRain.toFixed(1)} mm`;
  expFavCountEl.textContent = favs.length;

  recordsEmpty.hidden = list.length > 0;

  recordsGrid.innerHTML = list
    .map((rec) => {
      const isFav = favs.includes(rec.id);
      const barWidth = Math.min(100, Math.max(8, Math.round((rec.tempMax / 35) * 100)));
      return `
        <article class="card" data-id="${rec.id}">
          <div class="record-card-header">
            <h3>${rec.city}</h3>
            <button
              type="button"
              class="fav-btn"
              data-fav-id="${rec.id}"
              aria-pressed="${isFav}"
              aria-label="${isFav ? "Remove bookmark" : "Bookmark"} ${rec.city} ${rec.date}">
              ${isFav ? "★" : "☆"}
            </button>
          </div>
          <p class="date">${formatReadableDate(rec.date)} (${rec.date})</p>
          <p class="icon" aria-hidden="true">${rec.icon}</p>
          <p class="temp">${formatTemp(rec.tempMin)} to ${formatTemp(rec.tempMax)}</p>
          <p class="condition">${rec.condition}</p>
          <p class="humidity">Humidity: ${rec.humidity} %</p>
          <p class="wind">Wind: ${rec.windMax} km/h</p>
          <p class="rain">Rain: ${rec.rainMm.toFixed(1)} mm</p>
          <div class="temp-bar-wrap" aria-label="Max temperature scale bar">
            <div class="temp-bar-label">
              <span>Max Temp</span>
              <span>${formatTemp(rec.tempMax)}</span>
            </div>
            <div class="temp-bar-track">
              <div class="temp-bar-fill" style="width: ${barWidth}%;"></div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
};

recordsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-fav-id]");
  if (!btn) return;
  const id = btn.dataset.favId;
  const favs = readStorage(STORAGE_KEYS.favourites, []);
  const updated = favs.includes(id)
    ? favs.filter((item) => item !== id)
    : [...favs, id];
  writeStorage(STORAGE_KEYS.favourites, updated);
  renderExplorer();
});

const applyUrlParams = () => {
  const params = new URLSearchParams(window.location.search);
  const cityParam = params.get("city");
  const condParam = params.get("condition");
  const queryParam = params.get("q");
  if (cityParam && [...filterCity.options].some((o) => o.value === cityParam)) {
    filterCity.value = cityParam;
  }
  if (condParam && [...filterCondition.options].some((o) => o.value === condParam)) {
    filterCondition.value = condParam;
  }
  if (queryParam) filterSearch.value = queryParam;
};

copyLinkBtn.addEventListener("click", () => {
  const params = new URLSearchParams();
  if (filterCity.value !== "all") params.set("city", filterCity.value);
  if (filterCondition.value !== "all") params.set("condition", filterCondition.value);
  if (filterSearch.value.trim()) params.set("q", filterSearch.value.trim());
  const url = `${window.location.origin}${window.location.pathname}${params.toString() ? `?${params}` : ""}#explorer-section`;
  navigator.clipboard?.writeText(url).catch(() => {});
  const original = copyLinkBtn.textContent;
  copyLinkBtn.textContent = "✅ Link Copied!";
  setTimeout(() => { copyLinkBtn.textContent = original; }, 1800);
});

const clearErrors = () => {
  document.querySelectorAll(".error-msg").forEach((el) => { el.textContent = ""; });
  formSuccess.textContent = "";
};

const setError = (field, text) => {
  const el = document.getElementById(`err-${field}`);
  if (el) el.textContent = text;
};

recordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors();

  const city = document.getElementById("form-city").value.trim();
  const date = document.getElementById("form-date").value;
  const tempMaxRaw = document.getElementById("form-temp-max").value;
  const tempMinRaw = document.getElementById("form-temp-min").value;
  const humidityRaw = document.getElementById("form-humidity").value;
  const windRaw = document.getElementById("form-wind").value;
  const rainRaw = document.getElementById("form-rain").value;
  const condition = document.getElementById("form-condition").value;

  let valid = true;
  if (city.length < 2) { setError("city", "Please enter a city name (at least 2 letters)."); valid = false; }
  if (!date) { setError("date", "Please select a valid date."); valid = false; }

  const tempMax = Number(tempMaxRaw);
  const tempMin = Number(tempMinRaw);
  if (tempMaxRaw === "" || Number.isNaN(tempMax)) { setError("tempMax", "Enter a valid max temperature."); valid = false; }
  if (tempMinRaw === "" || Number.isNaN(tempMin)) { setError("tempMin", "Enter a valid min temperature."); valid = false; }
  if (valid && tempMin > tempMax) { setError("tempMin", "Min temp cannot be higher than max temp."); valid = false; }

  const humidity = Number(humidityRaw);
  if (humidityRaw === "" || humidity < 0 || humidity > 100) {
    setError("humidity", "Humidity must be between 0 and 100.");
    valid = false;
  }

  const windMax = Number(windRaw);
  if (windRaw === "" || windMax < 0) { setError("windMax", "Wind speed must be 0 or greater."); valid = false; }

  const rainMm = Number(rainRaw);
  if (rainRaw === "" || rainMm < 0) { setError("rainMm", "Rainfall must be 0 or greater."); valid = false; }

  if (!condition) { setError("condition", "Please choose a weather condition."); valid = false; }

  if (!valid) return;

  const newRecord = {
    id: `${city.toLowerCase().replace(/\s+/g, "-")}-${date}-${Date.now()}`,
    city,
    lat: 27.7172,
    lon: 85.324,
    date,
    tempMax,
    tempMin,
    humidity,
    windMax,
    rainChance: null,
    rainMm,
    condition,
    icon: CONDITION_ICONS[condition] || "🌤️"
  };

  const saved = readStorage(STORAGE_KEYS.userRecords, []);
  writeStorage(STORAGE_KEYS.userRecords, [newRecord, ...saved]);

  allRecords = [newRecord, ...allRecords];
  populateFilterDropdowns();
  renderExplorer();
  showReport(city);

  recordForm.reset();
  formSuccess.textContent = `Saved observation for ${city} (${date}) to your browser!`;
});

const handleCitySearch = () => {
  const input = cityInput.value.trim();
  if (!input) {
    showMessage("Please type a city name first.");
    return;
  }
  const match = getCities().find((c) => c.toLowerCase() === input.toLowerCase());
  if (!match) {
    showMessage(`City not found. Try: ${getCities().join(", ")}`);
    return;
  }
  showMessage("");
  showReport(match);
};

const handleMyLocation = () => {
  if (!navigator.geolocation) {
    showMessage("Geolocation is not supported by your browser.");
    return;
  }
  showMessage("Finding your nearest city...");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const closest = allRecords.reduce((best, rec) => {
        const dist = (rec.lat - latitude) ** 2 + (rec.lon - longitude) ** 2;
        if (!best || dist < best.dist) return { city: rec.city, dist };
        return best;
      }, null);

      if (closest) {
        cityInput.value = closest.city;
        showMessage(`Nearest city with data: ${closest.city}`);
        showReport(closest.city);
      }
    },
    () => showMessage("Could not access your location.")
  );
};

const loadData = async () => {
  showMessage("Loading climate data...");
  try {
    const res = await fetch("data.json");
    if (!res.ok) throw new Error(`HTTP ${res.status} loading data.json`);
    const json = await res.json();
    const userRecords = readStorage(STORAGE_KEYS.userRecords, []);
    allRecords = [...userRecords, ...json.records];
    showMessage("");
  } catch (err) {
    console.error(err);
    showMessage("Could not load data.json. Open this page with VS Code Live Server or GitHub Pages.");
    recordsEmpty.hidden = false;
    recordsEmpty.textContent = "Failed to load climate data from data.json. Please run using a local server.";
    return;
  }

  populateFilterDropdowns();
  applyUrlParams();
  drawRecent();
  showReport(currentCity);
  renderExplorer();
};

searchBtn.addEventListener("click", handleCitySearch);
myLocBtn.addEventListener("click", handleMyLocation);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleCitySearch();
});

unitRadios.forEach((radio) =>
  radio.addEventListener("change", () => {
    showReport(currentCity);
    renderExplorer();
  })
);

historyDateInput.addEventListener("change", () => {
  if (historyDateInput.value) renderSelectedHistoryCard(historyDateInput.value);
});

prevDateBtn.addEventListener("click", () => {
  const idx = currentPastDays.findIndex((d) => d.date === selectedHistoryDate);
  if (idx > 0) renderSelectedHistoryCard(currentPastDays[idx - 1].date);
});

nextDateBtn.addEventListener("click", () => {
  const idx = currentPastDays.findIndex((d) => d.date === selectedHistoryDate);
  if (idx !== -1 && idx < currentPastDays.length - 1) {
    renderSelectedHistoryCard(currentPastDays[idx + 1].date);
  }
});

[filterSearch, filterCity, filterCondition, sortBySelect].forEach((el) => {
  el.addEventListener("input", renderExplorer);
  el.addEventListener("change", renderExplorer);
});

favFilterBtn.addEventListener("click", () => {
  showFavsOnly = !showFavsOnly;
  favFilterBtn.setAttribute("aria-pressed", String(showFavsOnly));
  favFilterBtn.textContent = showFavsOnly ? "★ Showing Favourites" : "☆ Favourites Only";
  renderExplorer();
});

loadData();
