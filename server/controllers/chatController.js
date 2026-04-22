// controllers/chatbotController.js
// import fetch from "node-fetch";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const chatbotResponse = async (req, res) => {
  const { message, latitude, longitude } = req.body; // geolocation optional

  try {
    let weatherInfo = "";

    // ------------------ 1️⃣ Check if user mentioned city ------------------
    const weatherRegex = /(weather|temperature) (in|for)?\s*([a-zA-Z\s]+)/i;
    const match = message.match(weatherRegex);

    if (match) {
      const city = match[3]?.trim();
      if (city) {
        const weatherRes = await fetch(`${process.env.BASE_URL}/api/weather/${encodeURIComponent(city)}`);
        const data = await weatherRes.json();
        weatherInfo = !data.error
          ? `🌤️ Current weather in ${data.city}: ${data.temp}°C, ${data.description}, Humidity: ${data.humidity}%.`
          : `Sorry, I couldn't find weather for "${city}".`;
      }
    }
    // ------------------ 2️⃣ If geolocation provided ------------------
    else if (latitude && longitude) {
      const weatherRes = await fetch(`${process.env.BASE_URL}/api/weather/current-location?lat=${latitude}&lon=${longitude}`);
      const data = await weatherRes.json();
      weatherInfo = !data.error
        ? `🌤️ Current weather in ${data.city}: ${data.temp}°C, ${data.description}, Humidity: ${data.humidity}%.`
        : "Sorry, I couldn't fetch weather for your location.";
    }

    // ------------------ 3️⃣ Prepare prompt for OpenAI ------------------
    const prompt = weatherInfo ? `${message}\n\nWeather info: ${weatherInfo}` : message;

    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    // ------------------ 4️⃣ Respond with combined reply ------------------
    res.json({
      reply: (weatherInfo ? weatherInfo + "\n\n" : "") + aiResponse.choices[0].message.content,
    });
  } catch (err) {
    console.error("Chatbot error:", err);
    res.status(500).json({ error: "Error processing chatbot response" });
  }
};
