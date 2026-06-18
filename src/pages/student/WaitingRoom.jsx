import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";

import { db } from "../../firebase/config";

export default function WaitingRoom() {
  const [student, setStudent] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const uid = localStorage.getItem("studentUID");

    if (!uid) return;

    const unsubscribe = onSnapshot(doc(db, "students", uid), (snap) => {
      if (!snap.exists()) return;

      const data = snap.data();

      setStudent(data);

      if (data.status === "running") {
        navigate("/exam");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  if (!student) {
    return <h2>Loading...</h2>;
  }

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "40px auto",
      }}
    >
      <h1>SELEKTA</h1>

      <h2>
        Halo,
        {student.nama}
      </h2>

      <p>
        Asal SMP:
        {student.asalSmp}
      </p>

      <h3>Menunggu Pengawas Memulai Tes</h3>

      <p>
        Status:
        {student.status}
      </p>
    </div>
  );
}
