const express = require("express");
// const fetch = require("node-fetch");
const router = express.Router();

// 🧠 Chatbot route with weather integration
router.post("/", async (req, res) => {
  const { message, lat, lon } = req.body;

  try {
    if (message.toLowerCase().includes("weather")) {
      let url = "";

      if (lat && lon) {
        // 📍 Current location weather
        url = `http://localhost:5000/api/weather/current-location?lat=${lat}&lon=${lon}`;
      } else {
        // 🌆 City-based weather
        const city = message.split("in ")[1] || "Lahore";
        url = `http://localhost:5000/api/weather/${encodeURIComponent(city)}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.error) {
        return res.json({ reply: `⚠️ ${data.error}` });
      }

      return res.json({
        reply: `🌤️ Weather in ${data.city}:
- Temperature: ${data.temp}°C
- Condition: ${data.description}
- Humidity: ${data.humidity}%`,
      });
    }

    // Default AI reply (non-weather)
    res.json({ reply: "🤖 I'm your AI agent. I can tell you weather updates too!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ reply: "⚠️ Server error, please try again later." });
  }
});

module.exports = router;
