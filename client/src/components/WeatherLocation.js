import React, { useState, useEffect } from "react";

const WeatherLocation = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // ✅ Get user's current location
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          try {
            const res = await fetch(
              `http://localhost:5000/api/weather/current-location?lat=${latitude}&lon=${longitude}`
            );

            const data = await res.json();
            if (res.ok) {
              setWeather(data);
            } else {
              setError(data.error || "Failed to fetch weather");
            }
          } catch (err) {
            setError("Something went wrong");
          } finally {
            setLoading(false);
          }
        },
        () => {
          setError("Permission denied or location unavailable");
          setLoading(false);
        }
      );
    } else {
      setError("Geolocation not supported by your browser");
    }
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>🌍 Current Location Weather</h2>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {weather && (
        <div>
          <h3>{weather.city}</h3>
          <p>Temperature: {weather.temp}°C</p>
          <p>Condition: {weather.description}</p>
          <p>Humidity: {weather.humidity}%</p>
        </div>
      )}
    </div>
  );
};

export default WeatherLocation;
