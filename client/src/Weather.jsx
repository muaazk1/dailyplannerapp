/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the Weather.jsx page for the Daily Planner app. It is responsible for rendering the weather forecast interface.
*/

import { useEffect, useState } from 'react';

const CODES = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers',
  95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm'
};

/**
 * The Weather component that renders the weather forecast interface and manages the weather data state.
 * @param {Object} param0 - The component props.
 * @param {string} param0.date - The date for which to display weather forecast.
 * @returns {JSX.Element} The rendered Weather component.
 */
export default function Weather({ date }) {
  const [city, setCity] = useState('Greensboro');
  const [input, setInput] = useState('Greensboro');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setError('');

    /**
     * The loadWeather function fetches weather data for the specified city and updates the component state accordingly.
     * @returns {Promise<void>} A promise that resolves when the weather data is loaded or an error occurs.
     */
    async function loadWeather() {
      try {
        const geocodingRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );
        if (!geocodingRes.ok) throw new Error('Weather lookup failed');
        const geo = await geocodingRes.json();
        const place = geo.results?.[0];
        if (!place) throw new Error(`No place found for "${city}"`);

        const params = new URLSearchParams({
          latitude: place.latitude,
          longitude: place.longitude,
          daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
          temperature_unit: 'fahrenheit',
          timezone: 'auto',
          forecast_days: '7'
        });
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
        if (!weatherRes.ok) throw new Error('Weather lookup failed');
        const weatherData = await weatherRes.json();

        const days = weatherData.daily.time.map((d, i) => ({
          date: d,
          code: weatherData.daily.weather_code[i],
          high: Math.round(weatherData.daily.temperature_2m_max[i]),
          low: Math.round(weatherData.daily.temperature_2m_min[i]),
          precip: weatherData.daily.precipitation_probability_max[i]
        }));

        if (!cancelled) {
          setData({ place: [place.name, place.admin1].filter(Boolean).join(', '), days });
        }
      } catch (err) {
        if (!cancelled) { setData(null); setError(err.message); }
      }
    }

    loadWeather();
    return () => { cancelled = true; };
  }, [city]);


  const day = data?.days.find((d) => d.date === date);

  return (
    <aside className="weather">
      <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) setCity(input.trim()); }}>
        <label>
          Forecast for
          <input value={input} onChange={(e) => setInput(e.target.value)} />
        </label>
        <button type="submit" className="ghost">Update</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {data && (
        <div>
          <p className="place">{data.place}</p>
          {day ? (
            <>
              <p className="temp">{day.high}° <span>/ {day.low}°F</span></p>
              <p>{CODES[day.code] || 'Mixed conditions'}, {day.precip ?? 0}% chance of precipitation</p>
            </>
          ) : (
            <p>Forecasts cover the next 7 days.</p>
          )}
        </div>
      )}
    </aside>
  );
}
