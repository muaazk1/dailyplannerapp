/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the weather.js controller page. It is responsible for handling weather lookup requests. Uses an external API,
  the Open-Meteo API which allows geocoding a city, then fetching a 7-day forecast.
*/

/**
 * Creates an HTTP error with the specified status code and message.
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - The error message.
 * @returns {Error} The created error object with the specified status code and message.
 */
function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Fetches weather data from the specified URL and logs errors with the given label.
 * @param {string} url - The API endpoint URL.
 * @param {string} label - The label for logging purposes.
 * @returns {Promise<Response>} The fetch response object.
 */
async function fetchWeather(url, label) {
  let res = await fetch(url);
  if (!res.ok) {
    console.log(`${label} failed:`, res.status, await res.text());
    res = await fetch(url);
  }
  return res;
}

/** Handles the weather lookup request for a specified city.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
async function getWeatherController(req, res, next) {
  try {
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    if (!city || city.length > 80) {
      return next(createHttpError(400, 'A city name is required'));
    }

    const geocodingRes = await fetchWeather(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
      'Geocoding'
    );
    if (!geocodingRes.ok) return next(createHttpError(502, 'Weather lookup failed'));
    const geo = await geocodingRes.json();
    const place = geo.results?.[0];
    if (!place) return next(createHttpError(404, `No place found for "${city}"`));

    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      temperature_unit: 'fahrenheit',
      timezone: 'auto',
      forecast_days: '7'
    });

    const weatherRes = await fetchWeather(`https://api.open-meteo.com/v1/forecast?${params}`, 'Forecast');
    if (!weatherRes.ok) return next(createHttpError(502, 'Weather lookup failed'));
    const weather = await weatherRes.json();

    const days = weather.daily.time.map((date, i) => ({
      date,
      code: weather.daily.weather_code[i],
      high: Math.round(weather.daily.temperature_2m_max[i]),
      low: Math.round(weather.daily.temperature_2m_min[i]),
      precip: weather.daily.precipitation_probability_max[i]
    }));

    res.status(200).json({
      place: [place.name, place.admin1].filter(Boolean).join(', '),
      days
    });
  } catch (err) {
    next(err);
  }
}

export { getWeatherController };
