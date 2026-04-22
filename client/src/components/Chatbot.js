import "./Chatbot.css";
import EventNoteIcon from "@mui/icons-material/EventNote";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownOffAltIcon from "@mui/icons-material/ThumbDownOffAlt";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { logout } from "../redux/authSlice";

const Chatbot = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const user = useSelector((state) => state.auth.user);
  const avatarUrl = localStorage.getItem("avatar");

  const [messages, setMessages] = useState([
    {
      type: "sender",
      text: "👋 Hello! I am your AI Assistant. How can I help you today?",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: { like: false, dislike: false, note: false },
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const chatEndRef = useRef(null);

  // ✅ Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Redirect unauthenticated users
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  const toggleChat = () => setIsCollapsed((prev) => !prev);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("token");
    localStorage.removeItem("avatar");
    navigate("/login");
  };

  // ✅ Main send message function
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      type: "user",
      text: input.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: { like: false, dislike: false, note: false },
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      let botReply = "";

      // 🌤️ Current location weather
      if (userMessage.text.toLowerCase().includes("current location")) {
        if (navigator.geolocation) {
          await new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
              async (pos) => {
                try {
                  const { latitude, longitude } = pos.coords;
                  const res = await axios.get(
                    `http://localhost:5000/api/weather/current-location?lat=${latitude}&lon=${longitude}`
                  );
                  const data = res.data;
                  botReply = `🌤️ Weather in ${data.city}: ${data.temp}°C, ${data.description}, Humidity: ${data.humidity}%`;
                } catch (err) {
                  console.error(err);
                  botReply = "⚠️ Unable to fetch weather for your location.";
                }
                resolve();
              },
              (err) => {
                console.error(err);
                botReply = "⚠️ Please allow location access to get current weather.";
                resolve();
              }
            );
          });
        } else {
          botReply = "⚠️ Geolocation is not supported by your browser.";
        }
      }
      else if (/^global weather/i.test(userMessage.text)) {
        try {
          const res = await axios.get("http://localhost:5000/api/weather/global");
          const data = res.data;
          const reply = data
            .map((city) => `🌤️ ${city.city}: ${city.temp}°C, ${city.description}`)
            .join("\n");
          botReply = reply;
        } catch (err) {
          console.error(err);
          botReply = "⚠️ Failed to fetch global weather.";
        }
      }
      // 🤖 Normal AI chat
      else {
        const res = await axios.post("http://localhost:5000/chat", {
          message: userMessage.text,
          conversationId: "chat1",
        });
        botReply = res.data.reply || "🤖 Sorry, I didn’t understand that.";
      }

      const botMessage = {
        type: "sender",
        text: botReply,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        reactions: { like: false, dislike: false, note: false },
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          type: "sender",
          text: "⚠️ Something went wrong with the server.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          reactions: { like: false, dislike: false, note: false },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  const handleReaction = (index, type) => {
    setMessages((prev) =>
      prev.map((msg, i) => {
        if (i === index) {
          return {
            ...msg,
            reactions: { ...msg.reactions, [type]: !msg.reactions[type] },
          };
        }
        return msg;
      })
    );
  };

  return (
    <div className="chat-container">
      <div className={`chat-box ${isCollapsed ? "collapsed" : ""}`}>
        {/* Header */}
        <div className="chat-title-main d-flex justify-content-between align-items-center p-4">
          <div className="d-flex align-items-center">
            <div className="chatbot-logo">
              <img src="./images/Logo.svg" alt="Logo" />
            </div>
            <div className="title-text text-start ms-2">
              <h2 className="mb-0">WappGPT</h2>
              <div className="status">
                <div className="circle"></div>
                <p>Online</p>
              </div>
            </div>
          </div>

          {/* Dropdown */}
          <div className="user-dropdown" style={{ position: "relative", marginLeft: "auto" }}>
            <div
              className="user-info d-flex align-items-center mt-2"
              style={{ cursor: "pointer" }}
              onClick={() => setShowDropdown((prev) => !prev)}
            >
              <img
                src={avatarUrl ? `http://localhost:5000${avatarUrl}` : "./images/user-img.svg"}
                alt="User Avatar"
                style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              />
            </div>

            <div
              className={`dropdown-menu-custom ${showDropdown ? "show" : ""}`}
              style={{
                position: "absolute",
                top: "50px",
                right: "0",
                background: "#fff",
                borderRadius: "8px",
                width: "180px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                overflow: "hidden",
                transition: "all 0.3s ease",
                opacity: showDropdown ? 1 : 0,
                transform: showDropdown ? "translateY(0)" : "translateY(-10px)",
                pointerEvents: showDropdown ? "auto" : "none",
                zIndex: 100,
              }}
            >
              <div className="dropdown-item-text" style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                {user?.email}
              </div>
              <button
                className="dropdown-item"
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "none",
                  background: "transparent",
                  textAlign: "left",
                  cursor: "pointer",
                }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>

          {/* Collapse toggle */}
          <div className="minus-icon ms-3" style={{ cursor: "pointer" }} onClick={toggleChat}>
            <img
              src={isCollapsed ? "./images/plus-svgrepo-com.svg" : "./images/minus-cirlce.svg"}
              alt="toggle icon"
            />
          </div>
        </div>

        {/* Chat body */}
        <div className={`chat-body ${isCollapsed ? "hide" : "show"}`}>
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className="chat-message-box">
                <div className={`chat-message ${msg.type}`}>
                  <div className="message-text">{msg.text}</div>
                  <div className="msg-send-time">
                    <p>{msg.time}</p>
                    {msg.type === "user" && (
                      <div className="check-tick deliver-check ms-1">
                        <img src="../images/check.svg" alt="check" />
                      </div>
                    )}
                  </div>

                  {msg.type === "user" ? (
                    <div className="user-profile">
                      <img
                        src={avatarUrl ? `http://localhost:5000${avatarUrl}` : "./images/user-img.svg"}
                        alt="User Avatar"
                        style={{ width: "40px", height: "40px", borderRadius: "50%" }}
                      />
                    </div>
                  ) : (
                    <div className="sender-profile">
                      <img src="../images/sender.svg" alt="sender" />
                    </div>
                  )}

                  {msg.type === "sender" && (
                    <div className="sender-reaction-icons">
                      {msg.reactions.note ? (
                        <EventNoteIcon style={{ color: "white", cursor: "pointer" }} onClick={() => handleReaction(index, "note")} />
                      ) : (
                        <EventNoteOutlinedIcon style={{ color: "white", cursor: "pointer" }} onClick={() => handleReaction(index, "note")} />
                      )}
                      {msg.reactions.like ? (
                        <ThumbUpIcon style={{ color: "white", cursor: "pointer" }} onClick={() => handleReaction(index, "like")} />
                      ) : (
                        <ThumbUpOffAltIcon style={{ color: "white", cursor: "pointer" }} onClick={() => handleReaction(index, "like")} />
                      )}
                      {msg.reactions.dislike ? (
                        <ThumbDownIcon style={{ color: "white", cursor: "pointer" }} onClick={() => handleReaction(index, "dislike")} />
                      ) : (
                        <ThumbDownOffAltIcon style={{ color: "white", cursor: "pointer" }} onClick={() => handleReaction(index, "dislike")} />
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-message-box">
                <div className="chat-message sender loader">
                  <div className="typing-loader">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat footer */}
          <div className="chat-footer">
            <div className="footer-items">
              <button className="footer-item" onClick={() => setInput("🌤️ Show current location weather")}>
                <p>🌤️ Current Weather</p>
              </button>
              <button className="footer-item" onClick={() => setInput("Weather in Lahore")}>
                <p>🌍 Weather in Lahore</p>
              </button>
              <button className="footer-item" onClick={() => setInput("🙋‍♂️ FAQs")}>
                <p>🙋‍♂️ FAQs</p>
              </button>
            </div>

            <div className="chat-input">
              <input
                value={input}
                placeholder="Type your message here..."
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
              />
              <button onClick={sendMessage} disabled={loading}>
                <img src="../images/send.svg" alt="send" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
