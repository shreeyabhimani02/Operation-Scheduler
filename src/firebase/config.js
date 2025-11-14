// src/firebase/config.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCiDClqV7THMaMiHkSk9LaxlRiJZpaMTOg",
  authDomain: "hospital-scheduler-fee15.firebaseapp.com",
  projectId: "hospital-scheduler-fee15",
  storageBucket: "hospital-scheduler-fee15.firebasestorage.app",
  messagingSenderId: "41499040287",
  appId: "1:41499040287:web:ea40333875de88a1c7532a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
