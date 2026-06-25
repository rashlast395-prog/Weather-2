// ===== Aura Weather — Advanced Edition =====

function getFlagEmoji(countryCode) {
  if (!countryCode || countryCode.length !== 2) return '';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(ch => 127397 + ch.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

function dewPoint(tempC, humidity) {
  const a = 17.27;
  const b = 237.7;
  const gamma = (a * tempC) / (b + tempC) + Math.log(humidity / 100);
  return ((b * gamma) / (a - gamma)).toFixed(1);
}

function comfortIndex(tempC, humidity) {
  const dp = parseFloat(dewPoint(tempC, humidity));
  if (dp <= 10) return 'Dry';
  if (dp <= 13) return 'Very comfortable';
  if (dp <= 16) return 'Comfortable';
  if (dp <= 18) return 'Slightly humid';
  if (dp <= 21) return 'Humid';
  if (dp <= 24) return 'Very humid';
  return 'Oppressive';
}

// ===== Canvas Particle Background =====
class WeatherBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.type = '';
    this.running = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setType(type) {
    if (this.type === type) return;
    this.type = type;
    this.particles = [];
    this.initParticles();
    if (!this.running && this.particles.length > 0) {
      this.running = true;
      this.animate();
    }
  }

  initParticles() {
    this.particles = [];
    const isRain = this.type.includes('rain') || this.type.includes('storm');
    const isSnow = this.type.includes('snow');
    const count = isRain ? 180 : isSnow ? 120 : this.type.includes('cloud') ? 60 : 0;
    
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        speed: isRain ? 10 + Math.random() * 16 : isSnow ? 0.8 + Math.random() * 2.5 : 0,
        size: isRain ? 1 + Math.random() * 2 : isSnow ? 2 + Math.random() * 3 : 0,
        opacity: 0.25 + Math.random() * 0.45,
        wind: (Math.random() - 0.5) * 2,
      });
    }
  }

  animate() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    const isRain = this.type.includes('rain') || this.type.includes('storm');
    const isSnow = this.type.includes('snow');

    this.particles.forEach(p => {
      this.ctx.beginPath();
      if (isRain) {
        this.ctx.strokeStyle = `rgba(174, 194, 224, ${p.opacity})`;
        this.ctx.lineWidth = p.size;
        this.ctx.moveTo(p.x, p.y);
        this.ctx.lineTo(p.x - 1, p.y + 18);
        this.ctx.stroke();
      } else if (isSnow) {
        this.ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      }
      
      p.y += p.speed;
      p.x += p.wind + (isRain ? (Math.random() - 0.5) * 2 : 0);
      
      if (p.y > this.canvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * this.canvas.width;
      }
      if (p.x < -20) p.x = this.canvas.width + 20;
      if (p.x > this.canvas.width + 20) p.x = -20;
    });

    requestAnimationFrame(() => this.animate());
  }

  stop() {
    this.running = false;
    this.particles = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

// ===== Utility Functions =====
const Util = {
  debounce(fn, ms = 350) {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  },

  formatDate(d, opts = { weekday: 'long', month: 'long', day: 'numeric' }) {
    return new Date(d).toLocaleDateString(undefined, opts);
  },

  formatTime(d) {
    return new Date(d).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  },

  formatHour(d) {
    return new Date(d).toLocaleTimeString(undefined, { hour: 'numeric' });
  },

  dayName(d) {
    return new Date(d).toLocaleDateString(undefined, { weekday: 'short' });
  },

  windDir(deg) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(((deg % 360) / 22.5)) % 16];
  },

  cToF(c) {
    return c * 9 / 5 + 32;
  },

  toTemp(c) {
    return Store.unit() === 'f' ? Util.cToF(c) : c;
  },

  unitLabel() {
    return Store.unit() === 'f' ? '°F' : '°C';
  },

  codeMap(code, isDay = 1) {
    const map = {
      0: ['Clear sky', isDay ? 'clear-day' : 'clear-night'],
      1: ['Mainly clear', isDay ? 'clear-day' : 'clear-night'],
      2: ['Partly cloudy', 'cloudy'],
      3: ['Overcast', 'cloudy'],
      45: ['Fog', 'fog'],
      48: ['Rime fog', 'fog'],
      51: ['Light drizzle', 'rainy'],
      53: ['Drizzle', 'rainy'],
      55: ['Heavy drizzle', 'rainy'],
      56: ['Freezing drizzle', 'rainy'],
      57: ['Freezing drizzle', 'rainy'],
      61: ['Light rain', 'rainy'],
      63: ['Rain', 'rainy'],
      65: ['Heavy rain', 'rainy'],
      66: ['Freezing rain', 'rainy'],
      67: ['Freezing rain', 'rainy'],
      71: ['Light snow', 'snowy'],
      73: ['Snow', 'snowy'],
      75: ['Heavy snow', 'snowy'],
      77: ['Snow grains', 'snowy'],
      80: ['Rain showers', 'rainy'],
      81: ['Rain showers', 'rainy'],
      82: ['Violent rain', 'rainy'],
      85: ['Snow showers', 'snowy'],
      86: ['Heavy snow showers', 'snowy'],
      95: ['Thunderstorm', 'storm'],
      96: ['Thunderstorm w/ hail', 'storm'],
      99: ['Severe thunderstorm', 'storm'],
    };
    const [label, key] = map[code] || ['Unknown', 'cloudy'];
    return { label, key, icon: Icons[key] || Icons.cloudy };
  },
};

const Icons = {
  'clear-day': `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="12" fill="#FFC107"/><g stroke="#FFC107" stroke-width="3" stroke-linecap="round"><path d="M32 6v8M32 50v8M6 32h8M50 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M14 50l6-6"/></g></svg>`,
  'clear-night': `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path fill="#E3F2FD" d="M44 36a16 16 0 0 1-18-22 18 18 0 1 0 22 22 16 16 0 0 1-4 0z"/></svg>`,
  cloudy: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path fill="#90A4AE" d="M48 42a10 10 0 0 0-1.8-19.8A14 14 0 0 0 18 24a10 10 0 0 0 2 19.8z"/><path fill="#CFD8DC" d="M42 48a8 8 0 0 0-1.4-15.9A11 11 0 0 0 18 33a8 8 0 0 0 1.6 15.9z"/></svg>`,
  rainy: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path fill="#78909C" d="M46 32a10 10 0 0 0-1.8-19.8A14 14 0 0 0 16 14a10 10 0 0 0 2 19.8z"/><g stroke="#42A5F5" stroke-width="3" stroke-linecap="round"><path d="M22 42l-3 8M32 42l-3 8M42 42l-3 8"/></g></svg>`,
  snowy: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path fill="#B0BEC5" d="M46 32a10 10 0 0 0-1.8-19.8A14 14 0 0 0 16 14a10 10 0 0 0 2 19.8z"/><g fill="#fff"><circle cx="22" cy="46" r="2"/><circle cx="32" cy="50" r="2"/><circle cx="42" cy="46" r="2"/></g></svg>`,
  storm: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path fill="#546E7A" d="M46 32a10 10 0 0 0-1.8-19.8A14 14 0 0 0 16 14a10 10 0 0 0 2 19.8z"/><path fill="#FFD54F" d="M30 38l-6 12h6l-3 8 10-14h-7l4-6z"/></svg>`,
  fog: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path fill="#B0BEC5" d="M46 28a10 10 0 0 0-1.8-19.8A14 14 0 0 0 16 10a10 10 0 0 0 2 19.8z"/><g stroke="#B0BEC5" stroke-width="3" stroke-linecap="round"><path d="M12 42h40M16 50h32M20 56h24"/></g></svg>`,
};

// ===== DOM Cache =====
const DOM = {
  el: {},

  cache() {
    const ids = [
      'cityInput', 'clearBtn', 'searchBtn', 'locBtn', 'refreshBtn', 'themeBtn', 'themeIcon',
      'recentRow', 'toast', 'heroSkeleton', 'heroContent', 'cityName', 'dateTime',
      'nowIcon', 'temp', 'tempUnit', 'desc', 'feels', 'humidity', 'wind',
      'pressure', 'visibility', 'dewPoint',
      'comfort', 'aqi', 'hourlyList', 'hourlyHint', 'dailyList', 'alertBanner',
      'precipChart', 'unitC', 'unitF', 'regionsCard', 'regionsGrid', 'regionsCountry',
      'regionsHint', 'sunDot', 'sunriseLabel', 'sunsetLabel', 'windArrow',
      'uvArc', 'uvText', 'humGauge', 'pressureFill', 'weatherCanvas',
    ];
    ids.forEach(id => (this.el[id] = document.getElementById(id)));
  },

  setTheme(t) {
    document.body.dataset.theme = t;
    localStorage.setItem('aw_theme', t);

    this.el.themeIcon.innerHTML = t === 'dark'
      ? `<path fill="currentColor" d="M6.76 4.84 4.96 3.05 3.55 4.46l1.79 1.79 1.42-1.41zM1 13h3v-2H1v2zm10-9.95V0h-2v3.05h2zM20.45 4.46l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zM17.24 19.16l1.79 1.79 1.41-1.41-1.79-1.79-1.41 1.41zM20 11v2h3v-2h-3zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm-1 17h2v-3h-2v3zM3.55 19.54l1.41 1.41 1.79-1.79-1.41-1.41-1.79 1.79z"/>`
      : `<path fill="currentColor" d="M21 12.8A9 9 0 0 1 11.2 3a7 7 0 1 0 9.8 9.8z"/>`;
  },

  setUnit(u) {
    document.body.dataset.unit = u;
    localStorage.setItem('aw_unit', u);

    this.el.unitC.classList.toggle('is-active', u === 'c');
    this.el.unitF.classList.toggle('is-active', u === 'f');

    this.el.unitC.setAttribute('aria-pressed', u === 'c');
    this.el.unitF.setAttribute('aria-pressed', u === 'f');
  },

  setWeather(key) {
    document.body.dataset.weather = key;
  },

  toast(msg, ms = 4000) {
    const t = this.el.toast;
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;

    clearTimeout(this._tt);
    this._tt = setTimeout(() => (t.hidden = true), ms);
  },

  showHeroLoading(v) {
    this.el.heroSkeleton.style.display = v ? 'block' : 'none';
    this.el.heroContent.hidden = v;
  },
};

// ===== API Layer =====
const API = {
  async getCoordinates(city) {
    const r = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    if (!r.ok) throw new Error('Geocoding failed');

    const j = await r.json();
    if (!j.results || !j.results.length) throw new Error('City not found');

    const x = j.results[0];
    return {
      lat: x.latitude,
      lon: x.longitude,
      name: x.name,
      country: x.country,
      country_code: x.country_code || '',
      admin: x.admin1,
    };
  },

  async reverseGeocode(lat, lon) {
    try {
      const r = await fetch(
        `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=en&format=json`
      );
      const j = await r.json();

      if (j.results && j.results.length) {
        const x = j.results[0];
        return {
          name: x.name,
          country: x.country,
          country_code: x.country_code || '',
          admin: x.admin1,
        };
      }
    } catch {}

    return { name: `(${lat.toFixed(2)}, ${lon.toFixed(2)})`, country: '', country_code: '', admin: '' };
  },

  async getWeather(lat, lon) {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,is_day,surface_pressure',
      hourly: 'temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,visibility',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_speed_10m_max,precipitation_sum',
      timezone: 'auto',
      forecast_days: 7,
    });

    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!r.ok) throw new Error('Weather API failed');

    return r.json();
  },

  async getAirQuality(lat, lon) {
    try {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        current: 'us_aqi,pm2_5,pm10',
        timezone: 'auto',
      });

      const r = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`);
      if (!r.ok) return null;

      const j = await r.json();
      return j.current || null;
    } catch {
      return null;
    }
  },

  async getAlerts(lat, lon) {
    try {
      const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        timezone: 'auto',
      });

      const r = await fetch(`https://api.open-meteo.com/v1/alerts?${params}`);
      if (!r.ok) return [];

      const j = await r.json();
      return (j.alerts || []).map(a => ({
        level: this._alertSeverity(a.severity),
        title: a.event || 'Weather Alert',
        msg: a.description || a.instruction || 'No additional details available.',
        time: this._alertTime(a.onset, a.ends),
      }));
    } catch {
      return [];
    }
  },

  async getCountryRegions(countryName, countryCode) {
    if (!countryName) return [];
    try {
      const r = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(countryName)}&count=8&language=en&format=json`
      );
      if (!r.ok) return [];

      const j = await r.json();
      let results = j.results || [];

      if (countryCode && results.length) {
        results = results.filter(x => (x.country_code || '').toUpperCase() === countryCode.toUpperCase());
      }

      return results.slice(0, 6);
    } catch {
      return [];
    }
  },

  _alertSeverity(sev) {
    const s = String(sev || '').toLowerCase();
    if (['extreme', 'severe'].includes(s)) return 'severe';
    if (['moderate', 'minor'].includes(s)) return 'warning';
    return 'warning';
  },

  _alertTime(start, end) {
    if (!start && !end) return '';
    const s = start ? new Date(start).toLocaleString() : '';
    const e = end ? new Date(end).toLocaleString() : '';
    return `${s}${e ? '  →  ' + e : ''}`;
  },
};

// ===== Alerts =====
const Alerts = {
  async fetchFor(lat, lon) {
    try {
      const [official, derived] = await Promise.all([
        API.getAlerts(lat, lon),
        Promise.resolve(App._lastData ? this.build(App._lastData) : []),
      ]);
      this.render(official.length ? official : derived);
    } catch {
      if (App._lastData) {
        this.render(this.build(App._lastData));
      }
    }
  },

  build(data) {
    const alerts = [];
    const cur = data.current;
    const d = data.daily;

    const next24 = (data.hourly.weather_code || []).slice(0, 24);
    if ([95, 96, 99].includes(cur.weather_code) || next24.some(c => [95, 96, 99].includes(c))) {
      alerts.push({
        level: 'severe',
        title: 'Thunderstorm Warning',
        msg: 'Thunderstorms expected in your area within 24 hours. Seek shelter and avoid open spaces.',
      });
    }

    const maxT = Math.max(...d.temperature_2m_max.slice(0, 2));
    if (maxT >= 38) {
      alerts.push({
        level: 'severe',
        title: 'Extreme Heat Warning',
        msg: `Temperatures up to ${Math.round(Util.toTemp(maxT))}${Util.unitLabel()} expected. Stay hydrated and limit sun exposure.`,
      });
    } else if (maxT >= 33) {
      alerts.push({
        level: 'warning',
        title: 'Heat Advisory',
        msg: `High of ${Math.round(Util.toTemp(maxT))}${Util.unitLabel()} forecast in the next 48 hours.`,
      });
    }

    const minT = Math.min(...d.temperature_2m_min.slice(0, 2));
    if (minT <= -10) {
      alerts.push({
        level: 'severe',
        title: 'Extreme Cold Warning',
        msg: `Lows down to ${Math.round(Util.toTemp(minT))}${Util.unitLabel()}. Risk of frostbite — dress in layers.`,
      });
    } else if (minT <= 0) {
      alerts.push({
        level: 'warning',
        title: 'Freezing Temperatures',
        msg: `Below-freezing temperatures expected (${Math.round(Util.toTemp(minT))}${Util.unitLabel()}).`,
      });
    }

    const maxWind = Math.max(...(d.wind_speed_10m_max || [0]).slice(0, 2));
    if (maxWind >= 60) {
      alerts.push({
        level: 'severe',
        title: 'High Wind Warning',
        msg: `Wind gusts up to ${Math.round(maxWind)} km/h. Secure loose objects.`,
      });
    } else if (maxWind >= 40) {
      alerts.push({
        level: 'warning',
        title: 'Windy Conditions',
        msg: `Winds up to ${Math.round(maxWind)} km/h expected.`,
      });
    }

    const maxRain = Math.max(...(d.precipitation_sum || [0]).slice(0, 2));
    if (maxRain >= 25) {
      alerts.push({
        level: 'warning',
        title: 'Heavy Rainfall Advisory',
        msg: `Up to ${maxRain.toFixed(0)} mm expected. Possible flooding in low-lying areas.`,
      });
    }

    if ([45, 48].includes(cur.weather_code)) {
      alerts.push({
        level: 'warning',
        title: 'Fog Advisory',
        msg: 'Reduced visibility — drive with caution.',
      });
    }

    return alerts;
  },

  render(alerts) {
    const el = DOM.el.alertBanner;

    if (!alerts.length) {
      el.hidden = true;
      el.innerHTML = '';
      return;
    }

    el.hidden = false;
    el.innerHTML = alerts.map(a => `
      <div class="alert alert-${a.level}" role="alert" aria-label="${a.title}">
        <div class="alert-icon" aria-hidden="true">${a.level === 'severe' ? '⚠️' : 'ℹ️'}</div>
        <div class="alert-body">
          <div class="alert-header">
            <strong>${a.title}</strong>
            ${a.level ? `<span class="alert-level">${a.level.toUpperCase()}</span>` : ''}
          </div>
          ${a.time ? `<time class="alert-time" datetime="${a.time}">${a.time}</time>` : ''}
          <div class="alert-msg">${a.msg}</div>
          <div class="alert-actions">
            <button class="alert-toggle" type="button" aria-expanded="true" aria-label="Show less">Show less</button>
            <button class="alert-dismiss" type="button" aria-label="Dismiss alert">Dismiss</button>
          </div>
        </div>
      </div>
    `).join('');

    el.querySelectorAll('.alert-toggle').forEach(btn => {
      btn.addEventListener('click', function () {
        const expanded = this.getAttribute('aria-expanded') === 'true';
        this.setAttribute('aria-expanded', String(!expanded));
        this.textContent = expanded ? 'Show more' : 'Show less';
        const msg = this.closest('.alert-body').querySelector('.alert-msg');
        if (msg) {
          msg.hidden = expanded;
          msg.style.display = expanded ? 'none' : '';
        }
      });
    });

    el.querySelectorAll('.alert-dismiss').forEach(btn => {
      btn.addEventListener('click', function () {
        const alert = this.closest('.alert');
        alert.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        alert.style.opacity = '0';
        alert.style.transform = 'translateY(-10px)';
        setTimeout(() => {
          alert.remove();
          if (!el.children.length) {
            el.hidden = true;
          }
        }, 300);
      });
    });
  },
};

// ===== UI Renderer =====
const UI = {
  renderCurrent(place, data) {
    const cur = data.current;
    const code = Util.codeMap(cur.weather_code, cur.is_day);

    DOM.setWeather(code.key);

    DOM.el.cityName.textContent = [place.name, place.admin, place.country].filter(Boolean).join(' · ');
    DOM.el.dateTime.textContent = Util.formatDate(new Date()) + ' · ' + Util.formatTime(new Date());
    DOM.el.nowIcon.innerHTML = code.icon;
    DOM.el.temp.textContent = Math.round(Util.toTemp(cur.temperature_2m));
    DOM.el.tempUnit.textContent = Util.unitLabel();
    DOM.el.desc.textContent = code.label;
    DOM.el.feels.textContent = Math.round(Util.toTemp(cur.apparent_temperature));
    DOM.el.humidity.textContent = cur.relative_humidity_2m + '%';
    DOM.el.wind.textContent = Math.round(cur.wind_speed_10m) + ' km/h';
    DOM.el.pressure.textContent = Math.round(cur.pressure_msl) + ' hPa';

    const vis = data.hourly?.visibility?.[0];
    DOM.el.visibility.textContent = vis != null ? (vis / 1000).toFixed(1) + ' km' : '—';

    DOM.el.uvText.textContent =
      data.daily.uv_index_max?.[0] != null ? Math.round(data.daily.uv_index_max[0]) : '—';

    const dp = dewPoint(cur.temperature_2m, cur.relative_humidity_2m);
    DOM.el.dewPoint.textContent = dp + '°';
    DOM.el.comfort.textContent = comfortIndex(cur.temperature_2m, cur.relative_humidity_2m);

    // Sun tracker
    this.renderSunTracker(data);

    // Wind direction
    const windDeg = cur.wind_direction_10m;
    DOM.el.windArrow.style.transform = `rotate(${windDeg}deg)`;

    // Pressure bar
    const pressureNorm = Math.max(0, Math.min(1, (cur.pressure_msl - 980) / 60));
    DOM.el.pressureFill.style.width = (pressureNorm * 100) + '%';

    // Humidity gauge
    DOM.el.humGauge.style.width = cur.relative_humidity_2m + '%';

    // UV gauge
    this.renderUVGauge(data.daily.uv_index_max?.[0] || 0);

    DOM.showHeroLoading(false);
  },

  renderSunTracker(data) {
    const sunrise = new Date(data.daily.sunrise[0]).getTime();
    const sunset = new Date(data.daily.sunset[0]).getTime();
    const now = Date.now();
    const total = sunset - sunrise;
    const progress = Math.max(0, Math.min(1, (now - sunrise) / total));
    
    // Arc path: 10,38 to 290,38 with radius 140
    const startX = 10;
    const startY = 38;
    const endX = 290;
    const endY = 38;
    
    const sunX = startX + progress * (endX - startX);
    // Parabolic height for sun
    const sunY = startY - Math.sin(progress * Math.PI) * 130;
    
    DOM.el.sunDot.setAttribute('cx', sunX);
    DOM.el.sunDot.setAttribute('cy', sunY);
    DOM.el.sunriseLabel.textContent = 'Rise ' + Util.formatHour(data.daily.sunrise[0]);
    DOM.el.sunsetLabel.textContent = 'Set ' + Util.formatHour(data.daily.sunset[0]);
  },

  renderUVGauge(value) {
    const arc = DOM.el.uvArc;
    const text = DOM.el.uvText;
    if (!arc || !text) return;
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const percent = Math.min(value / 11, 1);
    const offset = circumference * (1 - percent);
    
    arc.style.strokeDasharray = `${circumference} ${circumference}`;
    arc.style.strokeDashoffset = offset;
    
    let color = '#4CAF50';
    if (value >= 3) color = '#FFC107';
    if (value >= 6) color = '#FF9800';
    if (value >= 8) color = '#F44336';
    if (value >= 11) color = '#9C27B0';
    
    arc.style.stroke = color;
    arc.style.transition = 'stroke-dashoffset 0.8s ease';
    text.textContent = Math.round(value);
    text.setAttribute('fill', color);
  },

  renderHourly(data) {
    const list = DOM.el.hourlyList;
    const now = new Date();
    const times = data.hourly.time;

    let startIdx = times.findIndex(t => new Date(t) >= now);
    if (startIdx < 0) startIdx = 0;

    const slice = times.slice(startIdx, startIdx + 24);
    list.innerHTML = '';

    slice.forEach((t, i) => {
      const idx = startIdx + i;
      const code = Util.codeMap(data.hourly.weather_code[idx], 1);
      const el = document.createElement('div');

      el.className = 'hour-card';
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'article');
      el.setAttribute('aria-label', `${Util.formatTime(t)}: ${Math.round(Util.toTemp(data.hourly.temperature_2m[idx]))}°, ${code.label}`);
      el.innerHTML = `
        <div class="h-time">${Util.formatTime(t)}</div>
        ${code.icon}
        <div class="h-temp">${Math.round(Util.toTemp(data.hourly.temperature_2m[idx]))}°</div>
        <div class="h-rain">💧 ${data.hourly.precipitation_probability[idx] ?? 0}%</div>
        <div class="h-wind">${Math.round(data.hourly.wind_speed_10m[idx])} km/h</div>
      `;

      list.appendChild(el);
    });

    DOM.el.hourlyHint.textContent = '';
  },

  renderDaily(data) {
    const list = DOM.el.dailyList;
    list.innerHTML = '';

    data.daily.time.forEach((t, i) => {
      const code = Util.codeMap(data.daily.weather_code[i], 1);
      const row = document.createElement('div');

      row.className = 'day-row';
      row.setAttribute('role', 'article');
      row.setAttribute('aria-label', `${i === 0 ? 'Today' : Util.dayName(t)}: ${Math.round(Util.toTemp(data.daily.temperature_2m_max[i]))}° / ${Math.round(Util.toTemp(data.daily.temperature_2m_min[i]))}°, ${code.label}`);
      row.innerHTML = `
        <div class="d-name">${i === 0 ? 'Today' : Util.dayName(t)}</div>
        ${code.icon}
        <div class="d-rain">💧 ${data.daily.precipitation_probability_max[i] ?? 0}%</div>
        <div class="d-temps">${Math.round(Util.toTemp(data.daily.temperature_2m_max[i]))}°<span class="d-min">${Math.round(Util.toTemp(data.daily.temperature_2m_min[i]))}°</span></div>
      `;

      list.appendChild(row);
    });
  },

  renderPrecip(data) {
    const chart = DOM.el.precipChart;
    const times = data.hourly.time;
    const now = new Date();

    let start = times.findIndex(t => new Date(t) >= now);
    if (start < 0) start = 0;

    const probs = data.hourly.precipitation_probability.slice(start, start + 24);
    const labels = times.slice(start, start + 24);
    chart.innerHTML = '';

    probs.forEach((p, i) => {
      const pct = p ?? 0;
      const label = Util.formatHour(labels[i]);
      const wrap = document.createElement('div');

      wrap.className = 'bar-wrap';
      wrap.setAttribute('tabindex', '0');
      wrap.setAttribute('role', 'button');
      wrap.setAttribute('aria-label', `${label}: ${pct}% chance of rain`);
      wrap.innerHTML = `
        <div class="bar-focus-tooltip" aria-hidden="true">${label}<br>${pct}% chance</div>
        <div class="bar" style="height: ${Math.max(pct, 2)}%" aria-hidden="true">
          <span class="bar-val">${pct}%</span>
        </div>
        <div class="bar-label">${i % 3 === 0 ? label : ''}</div>
      `;

      wrap.addEventListener('keydown', (e) => {
        const bars = Array.from(chart.querySelectorAll('.bar-wrap'));
        const idx = bars.indexOf(wrap);
        if (e.key === 'ArrowRight' && idx < bars.length - 1) {
          e.preventDefault();
          bars[idx + 1].focus();
        } else if (e.key === 'ArrowLeft' && idx > 0) {
          e.preventDefault();
          bars[idx - 1].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          bars[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          bars[bars.length - 1].focus();
        }
      });

      chart.appendChild(wrap);
    });
  },

  renderRecent() {
    const recents = Store.recents();
    const row = DOM.el.recentRow;
    row.innerHTML = '';

    recents.forEach(name => {
      const b = document.createElement('button');
      b.className = 'recent-chip';
      b.type = 'button';
      b.textContent = name;
      b.setAttribute('aria-label', `Show weather for ${name}`);
      b.addEventListener('click', () => App.searchCity(name));
      row.appendChild(b);
    });
  },

  async renderRegions(place, data) {
    const grid = DOM.el.regionsGrid;
    const hint = DOM.el.regionsHint;
    const countryLabel = DOM.el.regionsCountry;

    if (!place.country) {
      DOM.el.regionsCard.hidden = true;
      return;
    }

    countryLabel.textContent = place.country;
    hint.textContent = 'Loading regions…';
    DOM.el.regionsCard.hidden = false;

    grid.innerHTML = `
      <div class="skeleton r-skel"></div>
      <div class="skeleton r-skel"></div>
      <div class="skeleton r-skel"></div>
      <div class="skeleton r-skel"></div>
      <div class="skeleton r-skel"></div>
      <div class="skeleton r-skel"></div>
    `;

    try {
      const cities = await API.getCountryRegions(place.country, place.country_code || '');

      if (!cities.length) {
        hint.textContent = 'No other regions found';
        grid.innerHTML = '<div class="regions-empty">No additional regions available.</div>';
        return;
      }

      const weathers = await Promise.allSettled(
        cities.slice(0, 5).map(async (city) => {
          try {
            const w = await API.getWeather(city.latitude, city.longitude);
            const cur = w.current;
            const code = Util.codeMap(cur.weather_code, cur.is_day);
            return {
              name: city.name,
              flag: getFlagEmoji(city.country_code),
              temp: Math.round(Util.toTemp(cur.temperature_2m)),
              desc: code.label,
              icon: code.icon,
              key: code.key,
              lat: city.latitude,
              lon: city.longitude,
            };
          } catch {
            return null;
          }
        })
      );

      const valid = weathers.filter(r => r.status === 'fulfilled' && r.value).map(r => r.value);

      if (!valid.length) {
        hint.textContent = 'Could not load region weather';
        return;
      }

      hint.textContent = `${valid.length} region${valid.length !== 1 ? 's' : ''} available`;

      grid.innerHTML = valid.map(r => `
        <button
          class="region-card"
          type="button"
          data-lat="${r.lat}"
          data-lon="${r.lon}"
          data-name="${r.name}"
          data-country="${place.country || ''}"
          data-country-code="${place.country_code || ''}"
          role="listitem"
          aria-label="${r.name}: ${r.temp}°, ${r.desc}"
        >
          <div class="region-flag" aria-hidden="true">${r.flag}</div>
          <div class="region-info">
            <div class="region-name">${r.name}</div>
            <div class="region-weather">${r.icon} ${r.desc}</div>
          </div>
          <div class="region-temp">${r.temp}°</div>
        </button>
      `).join('');

      grid.querySelectorAll('.region-card').forEach(card => {
        card.addEventListener('click', () => {
          const { lat, lon, name, country, countryCode } = card.dataset;
          App.loadByCoords(parseFloat(lat), parseFloat(lon), {
            name,
            country,
            country_code: countryCode || '',
            admin: '',
          });
        });
      });
    } catch (e) {
      hint.textContent = 'Unable to load regions';
      console.error(e);
    }
  },
};

// ===== Store =====
const Store = {
  recents() {
    try {
      return JSON.parse(localStorage.getItem('aw_recent') || '[]');
    } catch {
      return [];
    }
  },

  pushRecent(name) {
    let r = this.recents().filter(x => x.toLowerCase() !== name.toLowerCase());
    r.unshift(name);
    r = r.slice(0, 3);

    localStorage.setItem('aw_recent', JSON.stringify(r));
    localStorage.setItem('aw_last', name);
  },

  last() {
    return localStorage.getItem('aw_last');
  },

  unit() {
    return localStorage.getItem('aw_unit') || 'c';
  },
};

// ===== App Controller =====
const App = {
  _lastData: null,
  _lastPlace: null,
  _lastLat: null,
  _lastLon: null,
  _lastWeatherCode: null,
  bg: null,

  async loadByCoords(lat, lon, placeOverride) {
    try {
      DOM.showHeroLoading(true);
      this._lastLat = lat;
      this._lastLon = lon;

      const place = placeOverride || (await API.reverseGeocode(lat, lon));
      
      const weatherPromise = API.getWeather(lat, lon);
      const aqiPromise = API.getAirQuality(lat, lon).catch(() => null);

      const [weather, aqi] = await Promise.all([weatherPromise, aqiPromise]);

      this._detectWeatherChange(weather);

      this._lastData = weather;
      this._lastPlace = place;

      this.renderAll();

      try {
        await this.renderRegions(place, weather);
      } catch (e) {
        console.error('Regions error:', e);
      }

      this.renderAQI(aqi);

      await Alerts.fetchFor(lat, lon);
    } catch (e) {
      console.error(e);
      DOM.showHeroLoading(false);
      DOM.toast(navigator.onLine ? ('Error: ' + e.message) : 'You appear to be offline');
    }
  },

  _detectWeatherChange(data) {
    const newCode = data.current.weather_code;
    if (this._lastWeatherCode != null && this._lastWeatherCode !== newCode) {
      const oldWeather = Util.codeMap(this._lastWeatherCode, 1);
      const newWeather = Util.codeMap(newCode, data.current.is_day);
      const newKey = newWeather.key;

      let msg = '';
      const toRain = ['rainy', 'storm'].includes(newKey);
      const toSun = ['clear-day', 'clear-night'].includes(newKey);
      const toSnow = ['snowy'].includes(newKey);

      if (toRain) {
        msg = `Weather changed: ${oldWeather.label} → ${newWeather.label}. Grab an umbrella! ☂️`;
      } else if (toSun) {
        msg = `Weather changed: ${oldWeather.label} → ${newWeather.label}. It's sunny — enjoy! ☀️`;
      } else if (toSnow) {
        msg = `Weather changed: ${oldWeather.label} → ${newWeather.label}. Bundle up! ❄️`;
      } else {
        msg = `Weather changed: ${oldWeather.label} → ${newWeather.label}`;
      }

      if (msg) DOM.toast(msg, 5000);
    }
    this._lastWeatherCode = newCode;
  },

  renderAQI(aqiData) {
    if (!aqiData || !aqiData.us_aqi) {
      DOM.el.aqi.textContent = '--';
      DOM.el.aqiDetail.textContent = '';
      return;
    }
    const aqi = Math.round(aqiData.us_aqi);
    DOM.el.aqi.textContent = aqi;
    let label = '';
    if (aqi <= 50) label = 'Good';
    else if (aqi <= 100) label = 'Moderate';
    else if (aqi <= 150) label = 'Unhealthy (Sensitive)';
    else if (aqi <= 200) label = 'Unhealthy';
    else label = 'Very Unhealthy';
    DOM.el.aqiDetail.textContent = label;
  },

  async refreshWeather() {
    if (!this._lastLat) {
      this.useGeolocation();
      return;
    }

    try {
      DOM.showHeroLoading(true);
      const dataPromise = API.getWeather(this._lastLat, this._lastLon);
      const aqiPromise = API.getAirQuality(this._lastLat, this._lastLon).catch(() => null);

      const [data, aqi] = await Promise.all([dataPromise, aqiPromise]);

      this._detectWeatherChange(data);
      this._lastData = data;
      this.renderAll();
      this.renderAQI(aqi);

      try {
        await this.renderRegions(this._lastPlace || {}, data);
      } catch (e) {
        console.error('Regions error:', e);
      }

      await Alerts.fetchFor(this._lastLat, this._lastLon);
    } catch (e) {
      DOM.showHeroLoading(false);
      DOM.toast('Unable to refresh weather');
    }
  },

  renderAll() {
    if (!this._lastData) return;

    UI.renderCurrent(this._lastPlace, this._lastData);
    UI.renderHourly(this._lastData);
    UI.renderDaily(this._lastData);
    UI.renderPrecip(this._lastData);

    if (this.bg && this._lastPlace) {
      this.bg.setType(this._lastData.current.weather_code ? 
        Util.codeMap(this._lastData.current.weather_code, this._lastData.current.is_day).key : 'clear-day');
    }
  },

  async searchCity(name) {
    const city = (name || '').trim();

    if (!city) {
      DOM.toast('Please enter a city name');
      return;
    }

    try {
      DOM.showHeroLoading(true);

      const place = await API.getCoordinates(city);
      Store.pushRecent(place.name);
      UI.renderRecent();

      await this.loadByCoords(place.lat, place.lon, place);
    } catch (e) {
      DOM.showHeroLoading(false);
      DOM.toast(e.message === 'City not found' ? `"${city}" not found` : 'Unable to fetch weather');
    }
  },

  useGeolocation() {
    if (!navigator.geolocation) {
      DOM.toast('Geolocation not supported');
      return;
    }

    DOM.showHeroLoading(true);

    const fallback = () => {
      DOM.showHeroLoading(false);
      DOM.toast('Location timeout. Showing default city.');
      const last = Store.last() || 'London';
      this.searchCity(last);
    };

    const timeoutId = setTimeout(fallback, 5000);

    navigator.geolocation.getCurrentPosition(
      pos => {
        clearTimeout(timeoutId);
        this.loadByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      err => {
        clearTimeout(timeoutId);
        fallback();
      },
      { timeout: 4000, enableHighAccuracy: false }
    );
  },

  init() {
    DOM.cache();
    
    // Initialize canvas background
    this.bg = new WeatherBackground(DOM.el.weatherCanvas);

    DOM.setTheme(localStorage.getItem('aw_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    DOM.setUnit(Store.unit());
    UI.renderRecent();

    DOM.el.themeBtn.addEventListener('click', () => DOM.setTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark'));
    DOM.el.searchBtn.addEventListener('click', () => this.searchCity(DOM.el.cityInput.value));
    DOM.el.locBtn.addEventListener('click', () => this.useGeolocation());
    DOM.el.refreshBtn.addEventListener('click', () => this.refreshWeather());
    DOM.el.cityInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') this.searchCity(DOM.el.cityInput.value);
    });
    DOM.el.cityInput.addEventListener('input', Util.debounce(e => {
      DOM.el.clearBtn.hidden = !e.target.value;
    }, 150));
    DOM.el.clearBtn.addEventListener('click', () => {
      DOM.el.cityInput.value = '';
      DOM.el.clearBtn.hidden = true;
      DOM.el.cityInput.focus();
    });

    DOM.el.unitC.addEventListener('click', () => {
      DOM.setUnit('c');
      this.renderAll();
    });
    DOM.el.unitF.addEventListener('click', () => {
      DOM.setUnit('f');
      this.renderAll();
    });

    window.addEventListener('offline', () => DOM.toast('You are offline'));
    window.addEventListener('online', () => DOM.toast('Back online!'));

    this.useGeolocation();
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
