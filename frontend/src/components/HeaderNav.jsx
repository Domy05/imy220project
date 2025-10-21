import React, { useState, useEffect } from "react";
import '../css/HeaderNav.css';
import { Link } from 'react-router-dom';
export default function HeaderNav({ isLoggedIn, onLogout }) {
  const [theme, setTheme] = useState('light');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser._id || currentUser.id || currentUser.userId;
  useEffect(() => {
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(`theme-${theme}`);
  }, [theme]);
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3001/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      onLogout();
    }
  };
  return (
    <header className="bg-primary-900 shadow-md">
      <nav aria-label="Main" className="flex items-center justify-between px-6 py-4">
        <ul className="flex gap-6 m-0 p-0">
          <li><Link to="/" className="text-white font-medium hover:text-secondary-100 transition-colors">Splash</Link></li>
          <li><Link to="/home" className="text-white font-medium hover:text-secondary-100 transition-colors">Home</Link></li>
          <li><Link to="/profile" className="text-white font-medium hover:text-secondary-100 transition-colors">Profile</Link></li>
          <li><Link to="/projects" className="text-white font-medium hover:text-secondary-100 transition-colors">Projects</Link></li>
          <li><Link to="/feed" className="text-white font-medium hover:text-secondary-100 transition-colors">Feed</Link></li>
        </ul>
        <div className="flex items-center gap-4">
          <button
            className={`px-5 py-2 rounded-full font-semibold text-base cursor-pointer shadow-sm transition-all duration-200 ${
              theme === 'dark' 
                ? 'bg-white text-primary-900 hover:bg-gray-100' 
                : 'bg-white text-primary-900 hover:bg-gray-100'
            }`}
            onClick={toggleTheme}
            aria-label="Toggle light/dark mode"
          >
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-5 py-2 rounded-full font-semibold text-base cursor-pointer shadow-sm transition-all duration-200 hover:bg-red-700"
            >
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
