import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { registerStudent } from "../../services/studentService";

export default function Login() {
  const [nama, setNama] = useState("");

  const [asalSmp, setAsalSmp] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!nama || !asalSmp) {
      alert("Lengkapi data");
      return;
    }

    try {
      await registerStudent(nama, asalSmp);

      navigate("/waiting");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #eff6ff 0%, #f4f5f7 100%)",
        fontFamily: "Inter, sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          background: "#ffffff",
          borderRadius: "20px",
          padding: "40px 32px",
          boxShadow: "0 10px 30px rgba(0,0,0,.08)",
          border: "1px solid #eef0f3",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "#eff6ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            fontSize: "28px",
          }}
        >
          🎓
        </div>
        <h1
          style={{
            fontSize: "20px",
            fontWeight: 700,
            color: "#111827",
            textAlign: "center",
            margin: "0 0 4px",
            lineHeight: 1.4,
          }}
        >
          Test SPMB
        </h1>
        <p
          style={{
            fontSize: "14px",
            color: "#6b7280",
            textAlign: "center",
            margin: "0 0 32px",
          }}
        >
          SMK Diponegoro
        </p>

        <div style={{ marginBottom: "16px" }}>
          <label
            style={{
              display: "block",
              fontSize: "13px",
              fontWeight: 600,
              color: "#374151",
              marginBottom: "6px",
            }}
          >
            Nama Lengkap
          </label>
          <input
            placeholder="Masukkan Nama Lengkap"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              fontSize: "14px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color .15s ease",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
        </div>

        <div style={{ marginBottom: "28px" }}>
          <label
            style={{
              display: "block",
              fontSize: "13px",
              fontWeight: 600,
              color: "#374151",
              marginBottom: "6px",
            }}
          >
            Asal SMP
          </label>
          <input
            placeholder="Asal SMP"
            value={asalSmp}
            onChange={(e) => setAsalSmp(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              fontSize: "14px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color .15s ease",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#2563eb")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
        </div>

        <br />
        <br />

        <button
          onClick={handleSubmit}
          style={{
            width: "100%",
            padding: "13px",
            borderRadius: "10px",
            border: "none",
            background: "#2563eb",
            color: "#fff",
            fontSize: "15px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "background .15s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#1d4ed8")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#2563eb")}
        >
          Masuk
        </button>
      </div>
    </div>
  );
}
