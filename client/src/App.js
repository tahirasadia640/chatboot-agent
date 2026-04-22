
import React from "react";
import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Chatbot from "./components/Chatbot";
import WelcomeScreen from "./components/WelcomeScreen";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Profile from "./pages/Profile";
import WeatherChat from "./components/WeatherChat";
import WeatherLocation from "./components/WeatherLocation";




function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          <Route path="/" element={<WelcomeScreen />} />
          <Route path="/chat" element={<Chatbot />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/weather" element={<WeatherChat />} />
          <Route path="/weather-location" element={<WeatherLocation />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
