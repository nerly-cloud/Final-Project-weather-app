import React, { useState } from "react";
import "./App.css";

const API_KEY = 
process.env.REACT_APP_OPENWEATHER_API_KEY;

function App() {
  const [cityText, setCitytext] = useState("");
  const [citylist, setcitylist] = useState([]);
  const [chosenCity, setchosenCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // get city suggestions when user types
  const handleCityChange = async (e) => {
    const value = e.target.value;
    setCitytext(value);
    setErrorMsg("");
    if (value.length < 2) {
      setcitylist([]);
      return;
    }
    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
          value
        )}&limit=5&appid=${API_KEY}`
      );
      const data = await res.json();
      setcitylist(data);
    } catch (err) {
      console.log(err);
      setErrorMsg("error loading city list.");
    }
  };

  // When user clicks a city from the list
    const handleCitySelect = (city) => {
      setchosenCity(city);
      setCitytext(`${city.name}, ${city.country}`);
      setcitylist([]);
      loadWeather(city.lat, city.lon);
    };

  // get current weather + forecast
  const loadWeather = async (lat, lon) => {
    if (!API_KEY) {
      setErrorMsg("API key is missing");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const weatherUrl =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
      const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

      const weatherRes = await fetch(weatherUrl);
      const forecastRes = await fetch(forecastUrl);

      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();
      setWeather(weatherData);

      // take 5 items (approx 5 days)
      const days = forecastData.list
        .filter((item, index) => index % 8 === 0)
        .slice(0, 5);
      setForecast(days);
    } catch (err) {
      console.log(err);
      setErrorMsg("error loading weather data.");
    } finally {
      setLoading(false);
    }
  };
// use browser current location
const useMyLocation = () => {
  if (!navigator.geolocation) {
    setErrorMsg("geolocation not supported.");
    return;
  }
  setLoading(true);
  setErrorMsg("");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      setchosenCity({
        name: "Current Location",
        country: "",
        lat: lat,
        lon: lon,
      });
      loadWeather(lat, lon);
    },
    () => {
      setLoading(false);
      setErrorMsg("could not get your location.");
    }
  );
};

const handleFormSubmit = (e) => {
  e.preventDefault();
  if (citylist.length > 0) {
    handleCitySelect(citylist[0]);
  }
};

return (
  <>
    <header className="app-header">
      <h1>Weather App</h1>
      <p>search a city to see the weather</p>
    </header>
    <form className="search" onSubmit={handleFormSubmit}>
      <div className="search-row">
        <input
          type="text"
          placeholder="type a city name..."
          value={cityText}
          onChange={handleCityChange}
        />
        <button type="submit">search</button>
      </div>
      {citylist.length > 0 && (
        <ul className="city-list">
          {citylist.map((city, index) => (
            <li key={index} onClick={() => handleCitySelect(city)}>
              {city.name}
              {city.state ? `, ${city.state}` : ""}, {city.country}
            </li>
          ))}
        </ul>
      )}
    </form>
    <div className="location-btn-wrap">
      <button type="button" onClick={useMyLocation}>
        Use my Current Location
      </button>
    </div>

    {errorMsg && <div className="error-msg">{errorMsg}</div>}
    {loading && <div className="loading-msg">Loading...</div>}

    {weather && (
      <section className="weather-card">
        <div className="weather-top">
          <div>
            <p className="city-label">
              {chosenCity?.name === "Current Location"
                ? "Current Location"
                : "Selected City"}
            </p>
            <h2>
              {weather.name}, {weather.sys.country}
            </h2>
          </div>
          {weather.weather && weather.weather[0] && (
            <img
              className="big-icon"
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
            />
          )}
        </div>

        <div className="main-desc">
          <span className="main-temp">{Math.round(weather.main.temp)}°C</span>
          <p className="main-desc">
            {weather.weather[0].description}
          </p>
          <p className="feels">
            Feels like {Math.round(weather.main.feels_like)}°C
          </p>
        </div>
        <div className="info-grid">
          <div className="info-box">
            <p className="info-label">Humidity</p>
            <p className="info-value">{weather.main.humidity}%</p>
          </div>
          <div className="info-box">
            <p className="info-label">Wind Speed</p>
            <p className="info-value">{weather.wind.speed} km/h</p>
          </div>
          <div className="info-box">
            <p className="info-label">Clouds</p>
            <p className="info-value">{weather.clouds?.all ?? 0}%</p>
          </div>
        </div>
      </section>
    )}

    {forecast.length > 0 && (
      <section className="forecast">
        <h3>Forecast</h3>
        <div className="forecast-grid">
          {forecast.map((item, index) => {
            const date = new Date(item.dt * 1000);
            const weekday = date.toLocaleDateString(undefined, {
              weekday: "short",
            });
            return (
              <div className="forecast-card" key={index}>
                <p className="forecast-day">{weekday}</p>
                {item.weather && item.weather[0] && (
                  <img
                    src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                    alt={item.weather[0].description}
                  />
                )}
                <p className="forecast-temp">
                  {Math.round(item.main.temp)}°C
                </p>
                <p className="forecast-desc">
                  {item.weather[0].description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    )}
  </>
);
}

/**
 * The main entry point for the Weather web application.
 * @component
 * @returns {JSX.Element} The rendered App component.
 */
export default App;