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
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f4f5f8",
          fontFamily: "Inter, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              border: "3px solid #dbeafe",
              borderTopColor: "#2563eb",
              borderRadius: "50%",
              margin: "0 auto 14px",
              animation: "spin .8s linear infinite",
            }}
          />
          <span style={{ fontSize: "14px", color: "#6b7280" }}>
            Memuat data...
          </span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const statusInfo = {
    waiting: { label: "Menunggu", color: "#d97706", bg: "#fffbeb" },
    running: { label: "Berlangsung", color: "#16a34a", bg: "#ecfdf5" },
    finished: { label: "Selesai", color: "#6b7280", bg: "#f3f4f6" },
  }[student.status] || {
    label: student.status,
    color: "#6b7280",
    bg: "#f3f4f6",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #eff6ff 0%, #f4f5f8 100%)",
        fontFamily: "Inter, sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "#fff",
          borderRadius: "22px",
          padding: "40px 32px",
          boxShadow: "0 12px 32px rgba(0,0,0,.08)",
          border: "1px solid #eef0f3",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: "#2563eb",
            marginBottom: "4px",
          }}
        >
          SPMB-TEST
        </div>
        <div
          style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "28px" }}
        >
          Sistem Seleksi Masuk Siswa
        </div>

        {/* Spinner animasi */}
        <div
          style={{
            position: "relative",
            width: "90px",
            height: "90px",
            margin: "0 auto 24px",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "4px solid #dbeafe",
              borderTopColor: "#2563eb",
              animation: "spin 1.1s linear infinite",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
            }}
          >
            ⏳
          </div>
        </div>

        <h2
          style={{
            fontSize: "19px",
            fontWeight: 700,
            color: "#111827",
            margin: "0 0 4px",
          }}
        >
          Halo, {student.nama}
        </h2>
        <p style={{ fontSize: "13px", color: "#6b7280", margin: "0 0 24px" }}>
          {student.asalSmp}
        </p>

        {/* Pesan utama */}
        <div
          style={{
            background: "#eff6ff",
            borderRadius: "14px",
            padding: "16px 18px",
            marginBottom: "18px",
            border: "1px solid #dbeafe",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: 700,
              color: "#1d4ed8",
              margin: "0 0 4px",
            }}
          >
            Menunggu pengawas memulai tes
          </h3>
          <p style={{ fontSize: "12px", color: "#3b82f6", margin: 0 }}>
            Halaman ini akan otomatis berpindah saat tes dimulai. Jangan tutup
            atau refresh halaman ini.
          </p>
        </div>

        {/* Status badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: statusInfo.bg,
            padding: "7px 16px",
            borderRadius: "999px",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: statusInfo.color,
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <span
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: statusInfo.color,
            }}
          >
            Status: {statusInfo.label}
          </span>
        </div>

        <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
      </div>
    </div>
  );
}
