import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, InputAdornment, TextField,} from "@mui/material";


const Signup = () => {
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isSignupSuccess, setIsSignupSuccess] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/chat");
    }
  }, [isAuthenticated, navigate]);

  const handleTogglePassword = () => setShowPassword(!showPassword);

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Invalid email format";
    if (!password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    try {
      const response = await axios.post("http://localhost:5000/auth/signup", {
        name,
        email,
        password,
      });
 console.log("Signup success:", response.data);
      if (response.data) {
        // ✅ Success modal (no auto-login)
        setModalMessage("Signup successful! Please login to continue.");
        setIsSignupSuccess(true);
        setModalOpen(true);
      } else {
        // ❌ Failure modal
        setModalMessage(response.data.message || "Signup failed!");
        setIsSignupSuccess(false);
        setModalOpen(true);
      }
    } catch (error) {
      console.error("Signup error:", error.response?.data || error.message);
      setModalMessage(error.response?.data?.message || "Signup failed!");
      setIsSignupSuccess(false);
      setModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    if (isSignupSuccess) {
      navigate("/login"); // ✅ Redirect only after clicking OK
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-box">
        <div className="chat-title-main d-flex justify-content-between align-items-center p-4">
          <div className="d-flex align-items-center">
            <div className="chatbot-logo">
              <img src="./images/Logo.svg" alt="Logo" />
            </div>
            <div className="title-text ms-2">
              <h2 className="mb-0">Signup</h2>
            </div>
          </div>
        </div>

        <div className="chat-messages p-4 justify-content-center max-heightof-msg">
          <div className="login-title-text">
                <h1>Signup to continue</h1>
          </div>
          <TextField
            label="Name"
            variant="outlined"
            fullWidth
            className="mb-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={!!errors.name}
            helperText={errors.name}
          />

          <TextField
            label="Email"
            type="email"
            variant="outlined"
            fullWidth
            className="mb-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!errors.email}
            helperText={errors.email}
          />

          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            variant="outlined"
            fullWidth
            className="mb-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!errors.password}
            helperText={errors.password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleTogglePassword} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <button onClick={handleSignup} className="start-chat w-100 mt-2">
            Signup
          </button>

          <p className="mt-3 text-center">
            Already have an account?{" "}
            <span
              style={{ color: "blue", cursor: "pointer" }}
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </p>
        </div>

        {/* ✅ Modal for success or error message */}
        <Dialog
          className="signup-modal"
          open={modalOpen}
          onClose={handleCloseModal}
        >
          <DialogTitle className="fw-bold">Signup Status</DialogTitle>
          <DialogContent>{modalMessage}</DialogContent>
          <DialogActions>
            <Button
              onClick={handleCloseModal}
              className="modal-btn w-100 mt-2"
              variant="contained"
              color={isSignupSuccess ? "primary" : "error"}
            >
              OK
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </div>
  );
};

export default Signup;
