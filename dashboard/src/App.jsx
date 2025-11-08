import { useEffect } from "react";
import {useState} from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import { create } from "zustand";
import "./App.css";

// Zustand Store
const useAppStore = create((set) => ({
  username: localStorage.getItem("username") || "",
  theme: localStorage.getItem("theme") || "light",
  setUsername: (name) => {
    localStorage.setItem("username", name);
    set({ username: name });
  },
  clearUsername: () => {
    localStorage.removeItem("username");
    set({ username: "" });
  },
  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", newTheme);
      return { theme: newTheme };
    }),
}));

// ----------------------
// Login Page
// ----------------------
function LoginPage() {
  const [name, setName] = useState("");
  const setUsername = useAppStore((s) => s.setUsername);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (name.trim() === "") return;
    setUsername(name.trim());
    navigate("/dashboard");
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Login</h1>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Enter username"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

// ----------------------
// Navbar Component
// ----------------------
function Navbar() {
  const { username, clearUsername, theme, toggleTheme } = useAppStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearUsername();
    navigate("/");
  };

  return (
    <div className={`navbar ${theme}`}>
      <h2> Dashboard</h2>
      <div className="nav-right">
        <span>Hello, <strong>{username}</strong></span>
        <button onClick={toggleTheme}>
          {theme === "light" ? "🌙 Dark" : "☀️ Light"}
        </button>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </div>
  );
}

// ----------------------
// Sidebar Component
// ----------------------
function Sidebar() {
  const { theme } = useAppStore();
  return (
    <div className={`sidebar ${theme}`}>
      <NavLink to="/dashboard/home" activeclassname="active"> Home</NavLink>
      <NavLink to="/dashboard/profile" activeclassname="active"> Profile</NavLink>
      <NavLink to="/dashboard/settings" activeclassname="active"> Settings</NavLink>
      <NavLink to="/dashboard/analytics" activeclassname="active"> Analytics</NavLink>
    </div>
  );
}

// ----------------------
// Dashboard Layout
// ----------------------
function DashboardLayout() {
  const { theme } = useAppStore();

  return (
    <div className={`dashboard ${theme}`}>
      <Navbar />
      <div className="dashboard-body">
        <Sidebar />
        <div className="dashboard-content">
          <Routes>
            <Route path="home" element={<Home />} />
            <Route path="profile" element={<Settings
             />} />
            <Route path="settings" element={<Settings />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="*" element={<Navigate to="home" />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

// ----------------------
// Dashboard Pages
// ----------------------
function Home() {
  return <h3> Welcome to the Home Page</h3>;
}

function Profile() {
  const username = useAppStore((s) => s.username);
  return (
    <div>
      <h3>👤 Profile Page</h3>
      <p>Your username: <strong>{username}</strong></p>
    </div>
  );
}

function Settings() {
  return (
    <div>
      <h3> Settings</h3>
      <p>Manage your preferences and account settings here.</p>
    </div>
  );
}

function Analytics() {
  return (
    <div>
      <h3> Analytics</h3>
      <p>Here you can view your activity statistics and performance insights.</p>
    </div>
  );
}

// ----------------------
// Protected Route Wrapper
// ----------------------
function ProtectedRoute({ children }) {
  const username = useAppStore((s) => s.username);
  return username ? children : <Navigate to="/" />;
}

// ----------------------
// Main App Component
// ----------------------
export default function App() {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}
