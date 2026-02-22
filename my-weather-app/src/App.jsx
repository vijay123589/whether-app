import { useState } from "react";

const WMO = {
  0: ["Clear Sky", "☀️"], 1: ["Mainly Clear", "🌤️"], 2: ["Partly Cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Foggy", "🌫️"], 48: ["Icy Fog", "🌫️"],
  51: ["Light Drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy Drizzle", "🌧️"],
  61: ["Light Rain", "🌧️"], 63: ["Moderate Rain", "🌧️"], 65: ["Heavy Rain", "🌧️"],
  71: ["Light Snow", "❄️"], 73: ["Moderate Snow", "❄️"], 75: ["Heavy Snow", "❄️"],
  80: ["Light Showers", "🌦️"], 81: ["Showers", "🌧️"], 82: ["Violent Showers", "🌧️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm + Hail", "⛈️"], 99: ["Severe Thunderstorm", "⛈️"],
};

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCelsius, setIsCelsius] = useState(true);

  async function fetchWeather() {
    if (!city.trim()) { setError("Please enter a city name."); return; }
    setError(""); setWeather(null); setLoading(true);

    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const geoData = await geoRes.json();
      if (!geoData.length) { setError("City not found. Try a more specific name."); setLoading(false); return; }

      const { lat, lon, display_name } = geoData[0];
      const locationLabel = display_name.split(",").slice(0, 2).join(",").trim();

      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,` +
        `weather_code,cloud_cover,wind_speed_10m,visibility&wind_speed_unit=kmh&timezone=auto`
      );
      const wData = await wRes.json();
      const c = wData.current;

      setWeather({
        location: locationLabel,
        tempC: Math.round(c.temperature_2m),
        feelsC: Math.round(c.apparent_temperature),
        humidity: c.relative_humidity_2m,
        wind: Math.round(c.wind_speed_10m),
        rain: c.precipitation_probability,
        clouds: c.cloud_cover,
        visibility: (c.visibility / 1000).toFixed(1),
        code: c.weather_code,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      setIsCelsius(true);
    } catch (e) {
      setError("Network error. Please check your internet connection.");
    }
    setLoading(false);
  }

  const toF = (c) => Math.round(c * 9 / 5 + 32);
  const temp = weather ? (isCelsius ? weather.tempC + "°C" : toF(weather.tempC) + "°F") : "";
  const feels = weather ? (isCelsius ? weather.feelsC + "°C" : toF(weather.feelsC) + "°F") : "";
  const [desc, emoji] = weather ? (WMO[weather.code] || ["Unknown", "🌡️"]) : ["", ""];

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #0b1e3d 0%, #0d2a50 50%, #0b1e3d 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', system-ui, sans-serif", padding: "2rem 1rem", color: "#e8f4fd"
    }}>
      <div style={{ position: "fixed", top: -200, right: -200, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, #1a6fa0, transparent)", filter: "blur(80px)", opacity: 0.2, pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: "100%", padding: "1rem", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", fontWeight: 800, fontSize: "1rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "#4fc3f7", marginBottom: "1.8rem" }}>
          ⛅ WeatherDrop
        </div>

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.2rem" }}>
          <input
            value={city}
            onChange={e => setCity(e.target.value)}
            onKeyDown={e => e.key === "Enter" && fetchWeather()}
            placeholder="Enter city (e.g. Chennai, London)"
            style={{
              flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 14, padding: "0.85rem 1.1rem", color: "#e8f4fd",
              fontSize: "0.95rem", outline: "none", fontFamily: "inherit"
            }}
          />
          <button
            onClick={fetchWeather}
            style={{
              background: "#4fc3f7", color: "#0b1e3d", border: "none", borderRadius: 14,
              padding: "0.85rem 1.2rem", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer",
              fontFamily: "inherit", whiteSpace: "nowrap"
            }}
          >
            Search
          </button>
        </div>

        {error && (
          <div style={{ background: "rgba(255,80,80,0.12)", border: "1px solid rgba(255,80,80,0.3)", borderRadius: 12, padding: "0.75rem 1rem", fontSize: "0.85rem", color: "#ff8a8a", marginBottom: "1rem" }}>
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div style={{ textAlign: "center", padding: "2rem", color: "#7eb8d4" }}>
            <div style={{
              width: 36, height: 36, border: "3px solid rgba(255,255,255,0.12)",
              borderTopColor: "#4fc3f7", borderRadius: "50%", margin: "0 auto 0.75rem",
              animation: "spin 0.8s linear infinite"
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }`}</style>
            Fetching weather…
          </div>
        )}

        {weather && (
          <div style={{
            background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 24, padding: "1.8rem", backdropFilter: "blur(20px)",
            animation: "slideUp 0.4s ease"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: "1.7rem", lineHeight: 1.1 }}>{weather.location.split(",")[0]}</div>
                <div style={{ fontSize: "0.8rem", color: "#7eb8d4", marginTop: 4 }}>{weather.location}</div>
              </div>
              <div style={{ fontSize: "3rem", lineHeight: 1 }}>{emoji}</div>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: "0.3rem", marginBottom: "0.3rem" }}>
              <span style={{ fontWeight: 800, fontSize: "4rem", lineHeight: 1, color: "#fff" }}>{isCelsius ? weather.tempC : toF(weather.tempC)}</span>
              <span style={{ fontSize: "1.4rem", color: "#7eb8d4" }}>{isCelsius ? "°C" : "°F"}</span>
            </div>
            <div style={{ fontSize: "0.9rem", color: "#81d4fa", fontStyle: "italic", marginBottom: "0.7rem" }}>{desc}</div>

            <button
              onClick={() => setIsCelsius(!isCelsius)}
              style={{
                background: "transparent", border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 50, padding: "0.28rem 0.8rem", color: "#7eb8d4",
                fontSize: "0.75rem", fontWeight: 600, cursor: "pointer", marginBottom: "1.3rem",
                fontFamily: "inherit"
              }}
            >
              Switch to {isCelsius ? "°F" : "°C"}
            </button>

            <div style={{ height: 1, background: "rgba(255,255,255,0.1)", marginBottom: "1.2rem" }} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
              {[
                ["💧 Humidity", weather.humidity + "%"],
                ["💨 Wind", weather.wind + " km/h"],
                ["🌡 Feels Like", feels],
                ["🌂 Rain Chance", weather.rain + "%"],
                ["☁️ Cloud Cover", weather.clouds + "%"],
                ["👁 Visibility", weather.visibility + " km"],
              ].map(([label, value]) => (
                <div key={label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "0.85rem 1rem" }}>
                  <div style={{ fontSize: "0.68rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#7eb8d4", marginBottom: "0.3rem", fontWeight: 600 }}>{label}</div>
                  <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#fff" }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: "right", fontSize: "0.7rem", color: "#7eb8d4", marginTop: "1rem" }}>
              Updated {weather.time}
            </div>
          </div>
        )}

        <div style={{ textAlign: "center", fontSize: "0.72rem", color: "#4a7a9a", marginTop: "1rem" }}>
          No API key required · Open-Meteo + OpenStreetMap
        </div>
      </div>
    </div>
  );
}
