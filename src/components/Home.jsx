import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="home-page">
      <div className="home-card">
        <h1>🏥 Operation Scheduler System</h1>
        <p className="subtitle">Efficiently manage surgeries, doctors, and patients</p>

        <div className="home-buttons">
          <Link to="/admin"><button className="admin-btn">Admin Page</button></Link>
          <Link to="/user"><button className="user-btn">User Page</button></Link>
        </div>

        <div className="auth-links">
          <p>Want to manage your account?</p>
          <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
        </div>
      </div>
    </div>
  );
}
