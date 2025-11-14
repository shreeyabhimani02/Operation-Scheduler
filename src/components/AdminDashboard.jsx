import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase/config";
import { updateDoc, doc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [doctorName, setDoctorName] = useState("");
  const [speciality, setSpeciality] = useState("");
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [otId, setOtId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [notes, setNotes] = useState("");
  const [filter, setFilter] = useState("");

  const navigate = useNavigate();

  const logout = () => {
    auth.signOut();
    navigate("/login");
  };

  // Auth check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) navigate("/login");
    });
    return () => unsubscribe();
  }, []);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      const docSnap = await getDocs(query(collection(db, "doctors"), orderBy("createdAt", "desc")));
      setDoctors(docSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const patSnap = await getDocs(query(collection(db, "patients"), orderBy("createdAt", "desc")));
      setPatients(patSnap.docs.map((p) => ({ id: p.id, ...p.data() })));

      const schSnap = await getDocs(query(collection(db, "schedules"), orderBy("createdAt", "desc")));
      setSchedules(schSnap.docs.map((s) => ({ id: s.id, ...s.data() })));
    };
    fetchData();
  }, []);
  
  const updateStatus = async (id, newStatus) => {
    await updateDoc(doc(db, "schedules", id), { status: newStatus });

    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    );

    alert("Status updated!");
  };

  // Add Doctor
  const addDoctor = async () => {
    if (!doctorName || !speciality) return alert("Fill all fields!");
    await addDoc(collection(db, "doctors"), {
      name: doctorName,
      speciality,
      createdAt: serverTimestamp(),
    });
    alert("Doctor added!");
    setDoctorName("");
    setSpeciality("");
  };

  // Add Patient
  const addPatient = async () => {
    if (!patientName || !age) return alert("Fill all fields!");
    await addDoc(collection(db, "patients"), {
      name: patientName,
      age,
      createdAt: serverTimestamp(),
    });
    alert("Patient added!");
    setPatientName("");
    setAge("");
  };

  // Schedule Operation
  const addSchedule = async () => {
    if (!selectedDoctor || !selectedPatient || !otId || !date || !startTime || !endTime) {
      return alert("Fill all fields!");
    }
    await addDoc(collection(db, "schedules"), {
      doctorId: selectedDoctor,
      patientId: selectedPatient,
      otId,
      date,
      startTime,
      endTime,
      notes,
      status: "scheduled",
      createdAt: serverTimestamp(),
    });
    alert("Operation scheduled!");
    setModalOpen(false);
    setSelectedDoctor("");
    setSelectedPatient("");
    setOtId("");
    setDate("");
    setStartTime("");
    setEndTime("");
    setNotes("");
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <button className="logout-btn" onClick={logout}>Logout</button>
      </div>

      <div className="dashboard-content">
        {/* Add Doctor */}
        <section>
          <h3>Add Doctor</h3>
          <input placeholder="Name" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} />
          <input placeholder="Speciality" value={speciality} onChange={(e) => setSpeciality(e.target.value)} />
          <select onChange={(e) => setFilter(e.target.value)}>
            <option value="">All Specialities</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Orthopedic">Orthopedic</option>
            <option value="Neurology">Neurology</option>
          </select>
          <button onClick={addDoctor}>Add Doctor</button>
        </section>

        {/* Add Patient */}
        <section>
          <h3>Add Patient</h3>
          <input placeholder="Name" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
          <input placeholder="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
          <button onClick={addPatient}>Add Patient</button>
        </section>

        {/* Schedule Operation Button */}
        <section>
          <h3>Schedule Operation</h3>
          <button onClick={() => setModalOpen(true)}>Open Scheduler</button>
        </section>

        {/* All Doctors */}
        <section>
          <h3>All Doctors</h3>
          {doctors
            .filter((d) => (filter ? d.speciality === filter : true)
          ).map((doc) => (
            <p key={doc.id}>{doc.name} — {doc.speciality}</p>
          ))}
        </section>

        {/* All Patients */}
        <section>
          <h3>All Patients</h3>
          {patients.map((pat) => (
            <p key={pat.id}>{pat.name} ({pat.age})</p>
          ))}
        </section>

        {/* All Schedules */}
       <section>
          <h3>All Schedules</h3>

          {schedules.map((s) => {
            const doctor = doctors.find((d) => d.id === s.doctorId);
            const patient = patients.find((p) => p.id === s.patientId);

            return (
              <div key={s.id} className="schedule-item">
                <p>
                  OT: {s.otId} | 
                  Doctor: {doctor ? doctor.name : "Unknown"} | 
                  Patient: {patient ? patient.name : "Unknown"} | 
                  Status: {s.status}
                </p>

                <button
                  style={{ marginRight: "10px" }}
                  onClick={() => updateStatus(s.id, "completed")}
                >
                  Complete
                </button>

                <button
                  style={{ background: "#888" }}
                  onClick={() => updateStatus(s.id, "cancelled")}
                >
                  Cancel
                </button>
              </div>
            );
          })}
        </section>


      </div>

      {/* === Schedule Modal === */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Schedule Operation</h3>
            <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}>
              <option value="">Select Doctor</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name} — {d.speciality}</option>
              ))}
            </select>

            <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}>
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <input placeholder="OT ID" value={otId} onChange={(e) => setOtId(e.target.value)} />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            <textarea placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />

            <div className="modal-buttons">
              <button onClick={addSchedule}>Schedule</button>
              <button onClick={() => setModalOpen(false)} className="cancel-btn">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
