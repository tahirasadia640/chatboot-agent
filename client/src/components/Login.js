import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../redux/authSlice";
import axios from "axios";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, InputAdornment, TextField, } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [modal, setModal] = useState({
    open: false,
    title: "",
    message: "",
    isSuccess: false,
  });

  // 🔹 Don’t auto-redirect on page load; only redirect after modal close
  useEffect(() => {
    if (isAuthenticated) {
      console.log("User already authenticated");
    }
  }, [isAuthenticated]);

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Email is invalid";
    if (!password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTogglePassword = () => setShowPassword(!showPassword);

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const response = await axios.post("http://localhost:5000/auth/login", {
        email,
        password,
      });

      if (response.data.token) {
        dispatch(login({
          token: response.data.token,
          user: { email },
        }));
        localStorage.setItem("token", response.data.token);

        // ✅ Show success modal instead of redirecting
        setModal({
          open: true,
          title: "Success",
          message: "Login successful! Click OK to continue.",
          isSuccess: true,
        });
      } else {
        setModal({
          open: true,
          title: "Login Failed",
          message: "Token not received.",
          isSuccess: false,
        });
      }
    } catch (error) {
      setModal({
        open: true,
        title: "Error",
        message: error.response?.data?.message || "Login failed!",
        isSuccess: false,
      });
    }
  };

  const handleCloseModal = () => {
    setModal({ ...modal, open: false });
    // ✅ Navigate only after user closes the success modal
    if (modal.isSuccess) {
      navigate("/chat");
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
              <h2 className="mb-0">Login</h2>
            </div>
          </div>
        </div>

        <div className="chat-messages p-4 justify-content-center max-heightof-msg">
          <div className="login-title-text">
            <h1>Login to continue</h1>
          </div>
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

          <button onClick={handleLogin} className="start-chat w-100 mt-2">
            Login
          </button>

          <p className="mt-3 text-center">
            Don't have an account?{" "}
            <span
              style={{ color: "blue", cursor: "pointer" }}
              onClick={() => navigate("/signup")}
            >
              Signup
            </span>
          </p>
        </div>
      </div>

      {/* ✅ Modal */}
      <Dialog className="signup-modal" open={modal.open} onClose={handleCloseModal}>
        <DialogTitle className="fw-bold">
          Login Status
        </DialogTitle>
        <DialogContent>
          <p className="mb-0"> {modal.message} </p>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseModal}
            className="modal-btn w-100 mt-2"
            variant="contained"
            color={modal.isSuccess ? "success" : "error"}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Login;
