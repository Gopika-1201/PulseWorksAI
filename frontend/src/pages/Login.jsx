
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000")
  .replace(/\/$/, "");
const API = `${API_BASE_URL}/api/auth`;

export default function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  
const handleSubmit = async (e) => {
  e.preventDefault();

  setMessage("");
  setLoading(true);

  try {
    let response;

    if (isRegister) {
      // Register new user
      response = await axios.post(`${API}/signup`, {
        name,
        email,
        password
      });

      setMessage("Account created successfully. Please login.");

      // Do not save token or navigate to tasks
      setMode("login");
      setName("");
      setEmail("");
      setPassword("");

      return;
    } else {
      // Login existing user
      response = await axios.post(`${API}/login`, {
        email,
        password
      });
    }

    // Save token only after login
    localStorage.setItem("token", response.data.token);

    // Save logged-in user details
    localStorage.setItem(
      "user",
      JSON.stringify(response.data.user)
    );

    // Update Navbar name
    window.dispatchEvent(new Event("userUpdated"));

    // Navigate to tasks only after login
    navigate("/tasks");

  } catch (error) {
    setMessage(
      error.response?.data?.message ||
      "Unable to connect to server. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


  const changeMode = (newMode) => {
    setMode(newMode);
    setMessage("");
    setPassword("");
  };

  return (
    <div className="login-screen">
      <div className="login-top-brand">
        <span className="brand-mark">P</span>

        <strong>
          PulseWorks <span>AI</span>
        </strong>
      </div>

      <div className="login-center">
        <div className="login-card">
          <div className="login-logo">P</div>

          <p className="eyebrow">WELCOME TO PULSEWORKS</p>

          <h1>
            {isRegister
              ? "Create your account"
              : "Welcome back"}
          </h1>

          <p className="login-subtitle">
            {isRegister
              ? "Create an account to get started."
              : "Sign in to continue to your workspace."}
          </p>

          {/* Login and Register tabs */}
          <div className="auth-tabs">
            <button
              type="button"
              className={
                !isRegister
                  ? "auth-tab active"
                  : "auth-tab"
              }
              onClick={() => changeMode("login")}
            >
              Login
            </button>

            <button
              type="button"
              className={
                isRegister
                  ? "auth-tab active"
                  : "auth-tab"
              }
              onClick={() => changeMode("register")}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <label className="field">
                <span>Full name</span>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </label>
            )}

            <label className="field">
              <span>Email address</span>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                required
              />
            </label>

            <label className="field">
              <span>Password</span>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
            </label>

            {/* Backend error message */}
            {message && (
              <p className="auth-message">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="primary-button login-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create account"
                : "Login"}

              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-note">
            <span>◇</span>
            Secure workspace for your team
          </div>
        </div>
      </div>

      <footer className="login-footer">
        <span>© 2026 PulseWorks AI</span>
        <span>Made for teams that move forward.</span>
      </footer>
    </div>
  );
}
