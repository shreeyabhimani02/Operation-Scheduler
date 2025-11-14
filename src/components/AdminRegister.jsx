import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { useNavigate } from "react-router-dom";

export default function AdminRegister() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const navigate = useNavigate();

  const handleAdminRegister = async (e) => {
    e.preventDefault();

    // 🔐 SECRET KEY CHECK (VERY IMPORTANT)
    if (secretKey !== "Admin2025@Hospital") {
      alert("Invalid Secret Key! You are not allowed to create admin accounts.");
      return;
    }

    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        email,
        role: "admin",
        createdAt: serverTimestamp(),
      });

      alert("Admin Registered Successfully!");
      navigate("/admin");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h2>Admin Registration</h2>
      <form onSubmit={handleAdminRegister}>
        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Secret Key"
          value={secretKey}
          onChange={(e) => setSecretKey(e.target.value)}
          required
        />

        <button type="submit">Create Admin</button>
      </form>
    </div>
  );
}
