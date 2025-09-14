import axios from "axios";
import { useState } from "react";
import "./Weather.css"; // import the CSS file

const WeatherApp = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Mapping weather codes from Open-Meteo to readable names
  const weatherCodes = {
    0: "☀️ Clear sky",
    1: "🌤️ Mainly clear",
    2: "⛅ Partly cloudy",
    3: "☁️ Overcast",
    45: "🌫️ Fog",
    48: "🌫️ Depositing rime fog",
    51: "🌦️ Light drizzle",
    61: "🌧️ Light rain",
    71: "❄️ Light snow",
    80: "🌦️ Rain showers",
    95: "⛈️ Thunderstorm",
  };

  const handleSearch = () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }
    setLoading(true);
    setError(null);
    setWeather(null);

    // Step 1: Get city coordinates
    axios
      .get(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`)
      .then((res) => {
        if (res.data.results && res.data.results.length > 0) {
          const { latitude, longitude, name, country } = res.data.results[0];
          return axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
          ).then((weatherRes) => {
            setWeather({
              ...weatherRes.data.current_weather,
              location: `${name}, ${country}`,
            });
          });
        } else {
          throw new Error("City not found");
        }
      })
      .catch(() => setError("❌ Could not fetch weather. Try again."))
      .finally(() => setLoading(false));
  };

  return (
    <div className="app">
      <h1 className="title"> Modern Weather App</h1>
      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {loading && <p className="loading">Loading...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="card">
          <h2>{weather.location}</h2>
          <p className="temp">{weather.temperature}°C</p>
          <p>{weatherCodes[weather.weathercode] || "🌍 Unknown"}</p>
          <p>💨 {weather.windspeed} km/h wind</p>
          <p>🧭 {weather.winddirection}° direction</p>
          <small>{weather.time}</small>
        </div>
      )}
    </div>
  );
};

export default WeatherApp;
