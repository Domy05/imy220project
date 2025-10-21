import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import HeaderNav from "./components/HeaderNav.jsx";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProjectPreview from "./components/ProjectPreview.jsx";
import ProfilePreview from "./components/ProfilePreview.jsx";
import CreateProjectForm from "./components/CreateProjectForm.jsx";
import EditProfileForm from "./components/EditProfileForm.jsx";
import EditProjectForm from "./components/EditProjectForm.jsx";
import LoginForm from "./components/LoginForm.jsx";
import SignUpForm from "./components/SignUpForm.jsx";
import SplashPage from "./pages/SplashPage.js";
import HomePage from "./pages/HomePage.js";
import ProfilePage from "./pages/ProfilePage.js";
import Profile from "./components/Profile.jsx";
import ProjectPage from "./pages/ProjectPage.js";
import ProjectViewPage from "./pages/ProjectViewPage.js";
import Project from "./components/Project.jsx";
import FeedItem from "./components/FeedItem.jsx";
import FeedPage from "./pages/FeedPage.js";
import FeedList from "./components/FeedList.jsx";
import "../public/tailwind-output.css";
import SearchInput from "./components/SearchInput.jsx";
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  
  // Check if user is logged in on mount
  useEffect(() => {
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!(user && token));
  }, []);
  
  useEffect(() => {
    const handler = () => setIsLoggedIn(!!(localStorage.getItem('user') && localStorage.getItem('token')));
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);
  
  const handleLogin = (user) => {
    setIsLoggedIn(true);
    setShowSignUp(false);
  };
  
  const handleSignUp = (user) => {
    setIsLoggedIn(true);
    setShowSignUp(false);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    window.location.href = '/'; // Force redirect to splash page
  };
  return (
    <>
      <HeaderNav isLoggedIn={isLoggedIn} onLogout={handleLogout} />
      <main>
        <Routes>
          {!isLoggedIn ? (
            <>
              {/* Unauthenticated users: only allow Splash, Login, Register */}
              <Route path="/" element={<SplashPage />} />
              <Route path="/login" element={<LoginForm onLogin={handleLogin} />} />
              <Route path="/register" element={<SignUpForm onSignUp={handleSignUp} />} />
              {/* Redirect all other routes to Splash */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          ) : (
            <>
              {/* Authenticated users can access all pages */}
              <Route path="/" element={<SplashPage />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:id" element={<ProfilePage />} />
              <Route path="/projects" element={<ProjectPage />} />
              <Route path="/project/:id" element={<ProjectViewPage />} />
              <Route path="/feed" element={<FeedPage />} />
              {/* Redirect unknown routes to home */}
              <Route path="*" element={<Navigate to="/home" replace />} />
            </>
          )}
        </Routes>
      </main>
    </>
  );
}
const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
