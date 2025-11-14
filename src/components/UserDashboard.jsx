import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase/config";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "./UserDashboard.css";

export default function UserDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const logout = () => {
    auth.signOut();
    navigate("/");
  };

  useEffect(() => {
    const fetchData = async () => {
      const docSnap = await getDocs(
        query(collection(db, "doctors"), orderBy("createdAt", "desc"))
      );
      setDoctors(docSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const schSnap = await getDocs(
        query(collection(db, "schedules"), orderBy("createdAt", "desc"))
      );
      setSchedules(schSnap.docs.map((s) => ({ id: s.id, ...s.data() })));

      const patSnap = await getDocs(
        query(collection(db, "patients"), orderBy("createdAt", "desc"))
      );
      setPatients(patSnap.docs.map((p) => ({ id: p.id, ...p.data() })));

    };

    fetchData();
  }, []);

  return (
    <div className="user-dashboard">
      {/* === Fixed Header === */}
      <div className="user-dashboard-header">
        <h2>User Dashboard</h2>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

      {/* === Main Scrollable Content === */}
      <div className="user-dashboard-content">
        <section>
          <h3>Available Doctors</h3>
          <input
            className="search-input"
            placeholder="Search doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {doctors.length === 0 ? (
            <p className="empty-text">No doctors added yet.</p>
          ) : (
            <div className="info-list">
              {doctors
                .filter((d) =>
                  d.name.toLowerCase().includes(search.toLowerCase())
                ).map((doc) => (
                <div className="info-item" key={doc.id}>
                  {doc.name} — {doc.speciality}
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3>Upcoming Operations</h3>
          {schedules.map((s) => {
            const doctor = doctors.find((d) => d.id === s.doctorId);
            const patient = patients.find((p) => p.id === s.patientId);

            return (
              <p key={s.id}>
                OT: {s.otId} | 
                Doctor: {doctor ? doctor.name : "Unknown"} |
                Patient: {patient ? patient.name : "Unknown"} |
                Status: {s.status}
              </p>
            );
          })}
        </section>
        
        <section>
          <h3>Past Operations</h3>
          {schedules
            .filter((s) => s.status === "completed")
            .map((s) => {
              const doctor = doctors.find((d) => d.id === s.doctorId);
              const patient = patients.find((p) => p.id === s.patientId);

              return (
                <p key={s.id}>
                  OT: {s.otId} |
                  Doctor: {doctor ? doctor.name : "Unknown"} |
                  Patient: {patient ? patient.name : "Unknown"} |
                  Date: {s.date}
                </p>
              );
            })}
        </section>


      </div>
    </div>
  );
}
