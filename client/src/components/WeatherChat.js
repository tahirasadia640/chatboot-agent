import React, { useState } from "react";

const WeatherChat = () => {
  const [message, setMessage] = useState(""); // User message input
  const [reply, setReply] = useState("");     // Chatbot reply
  const [loading, setLoading] = useState(false);

  const getWeather = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          const res = await fetch("http://localhost:5000/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: message || "Tell me the weather here",
              latitude,
              longitude,
            }),
          });

          const data = await res.json();

          if (data.reply) setReply(data.reply);
          else setReply("Could not fetch weather.");

        } catch (err) {
          console.error("Error:", err);
          setReply("Server error.");
        }

        setLoading(false);
      },
      (err) => {
        console.error(err);
        alert("Could not get your location: " + err.message);
        setLoading(false);
      }
    );
  };

  const handleSend = async () => {
    if (!message) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      if (data.reply) setReply(data.reply);
      else setReply("No reply from server.");
    } catch (err) {
      console.error(err);
      setReply("Server error.");
    }

    setLoading(false);
    setMessage("");
  };

  return (
    <div style={{ maxWidth: "500px", margin: "20px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "10px" }}>
      <h2>Weather Chatbot</h2>

      <div style={{ marginBottom: "10px" }}>
        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ width: "70%", padding: "8px" }}
        />
        <button onClick={handleSend} style={{ padding: "8px 12px", marginLeft: "10px" }}>Send</button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <button onClick={getWeather} style={{ padding: "8px 12px" }}>
          Get Weather for Current Location
        </button>
      </div>

      <div style={{ minHeight: "80px", background: "#f9f9f9", padding: "10px", borderRadius: "8px" }}>
        {loading ? "Loading..." : reply}
      </div>
    </div>
  );
};

export default WeatherChat;
