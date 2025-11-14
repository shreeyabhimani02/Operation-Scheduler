import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secretKey, setSecretKey] = useState("");   // 🔥 NEW STATE
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    // 🔥 Default user role
    let assignedRole = "user";

    // 🔥 Admin can register using secret key
    if (secretKey === "Admin2025@Hospital") {
      assignedRole = "admin";
    }

    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        name,
        email,
        role: assignedRole,     // 🔥 Set role here
        createdAt: serverTimestamp(),
      });

      alert("Registered successfully!");

      // 🔥 Redirect based on role
      if (assignedRole === "admin") navigate("/admin");
      else navigate("/user");

    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h2>Register</h2>
      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Admin Secret Key (Optional)"
          value={secretKey}
          onChange={(e) => setSecretKey(e.target.value)}
        />

        <button type="submit">Register</button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
