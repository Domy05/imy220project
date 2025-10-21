import React, { useState } from "react";
import "../css/LoginForm.css";
export default function LoginForm({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch("http://localhost:3001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok && data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);
        onLogin?.(data.user);
        // Use window.location for hard redirect to ensure state updates
        window.location.href = '/home';
      } else {
        setError(data.error || data.message || "Login failed.");
      }
    } catch (err) {
      console.error('Login error:', err);
      setError("Network error. Please try again.");
    }
  };
  return (
    <div className="login-form-container">
      <form onSubmit={submit} aria-label="Login">
        <fieldset>
          <legend>Login</legend>
          <label>
            Email
            <input
              type="email"
              value={email}
              placeholder="imy220@uniP.com"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              placeholder="Enter password here"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
          <button type="submit">Sign in</button>
        </fieldset>
      </form>
    </div>
  );
}
