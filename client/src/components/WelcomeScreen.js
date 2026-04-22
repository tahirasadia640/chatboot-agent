import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Get auth state from Redux
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/chat"); // redirect to chat if logged in
    }
  }, [isAuthenticated, navigate]);

  // Redirect to login page on Start Chat button
  const handleStart = () => {
    navigate("/login");
  };

  // Handle minus icon click
  const handleToggle = () => {
    dispatch(logout()); // clear Redux auth state
    localStorage.removeItem("token"); // remove token from localStorage
    navigate("/login"); // redirect to login
  };

  return (
    <div className="chat-container">
      <div className="chat-box">
        <div className="chat-title-main d-flex justify-content-between align-items-center p-4">
          <div className="d-flex align-items-center">
            <div className="chatbot-logo">
              <img src="./images/Logo.svg" alt="Logo" />
            </div>
          </div>
          <div
            className="minus-icon"
            onClick={handleToggle}
            style={{ cursor: "pointer" }}
          >
            <img src="./images/minus-cirlce.svg" alt="minus icon" />
          </div>
        </div>

        <div className="chat-messages p-4 justify-content-center max-heightof-msg">
          <div className="welcome-chat">
            <h1>Welcome to ChatBot 🤖</h1>
            <p>
              Hi! I am your friendly chatbot. I can help you with questions, guide you, or just have a fun chat.
            </p>
          </div>
          <button onClick={handleStart} className="start-chat transition">
            Start Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
