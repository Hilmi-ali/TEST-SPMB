import { useEffect, useState } from "react";

import { collection, onSnapshot, doc } from "firebase/firestore";
import { startExam } from "../../services/adminService";
import { db } from "../../firebase/config";
import * as XLSX from "xlsx";
import { finishSession } from "../../services/sessionService";

export default function DashboardAdmin() {
  const [students, setStudents] = useState([]);
  const [examData, setExamData] = useState(null);

  const [activeSession, setActiveSession] = useState(null);

  const waitingStudents = students.filter((s) => s.status === "waiting");
  const runningStudents = students.filter((s) => s.status === "running");
  const finishedStudents = students.filter((s) => s.status === "finished");
  const ranking = [...finishedStudents].sort(
    (a, b) => (b.score || 0) - (a.score || 0),
  );

  const [sessions, setSessions] = useState([]);

  const [starting, setStarting] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [searchStudent, setSearchStudent] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "students"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setStudents(data);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "sessions"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      data.sort((a, b) => a.sessionNumber - b.sessionNumber);
      setSessions(data);
    });

    return () => unsubscribe();
  }, []);

  const handleStart = async () => {
    try {
      if (starting) return;

      setStarting(true);

      await startExam();

      alert("Tes berhasil dimulai");
    } catch (err) {
      alert(err.message);
    } finally {
      setStarting(false);
    }
  };

  const handleFinishSession = async () => {
    try {
      if (!examData?.activeSession) {
        alert("Tidak ada gelombang aktif");

        return;
      }

      await finishSession(examData.activeSession);

      alert("Gelombang selesai");
    } catch (err) {
      console.error(err);

      alert("Gagal menyelesaikan gelombang");
    }
  };

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, "exam", "current"), (snap) => {
      if (!snap.exists()) return;

      setExamData(snap.data());
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!examData?.activeSession) return;

    const unsubscribe = onSnapshot(
      doc(db, "sessions", examData.activeSession),
      (snap) => {
        if (!snap.exists()) return;

        setActiveSession(snap.data());
      },
    );

    return () => unsubscribe();
  }, [examData]);

  const sortedStudents = [...students].sort((a, b) => {
    if (a.status === "running" && b.status !== "running") {
      return -1;
    }

    if (a.status !== "running" && b.status === "running") {
      return 1;
    }

    return 0;
  });

  const filteredStudents = sortedStudents.filter((student) => {
    const keyword = searchStudent.toLowerCase();

    return (
      student.nama?.toLowerCase().includes(keyword) ||
      student.asalSmp?.toLowerCase().includes(keyword)
    );
  });

  const exportRankingToExcel = () => {
    if (ranking.length === 0) {
      alert("Belum ada data ranking");
      return;
    }

    const data = ranking.map((student, index) => ({
      No: index + 1,
      Nama: student.nama || "-",
      SMP: student.asalSmp || "-",
      Nilai: student.score || 0,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Ranking SPMB");

    XLSX.writeFile(
      workbook,
      `Ranking_SPMB_${new Date().toLocaleDateString("id-ID")}.xlsx`,
    );
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        background: "#f4f5f8",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
      }}
    >
      {/* SIDEBAR */}

      <div
        style={{
          width: "240px",
          background: "#0f172a",
          color: "white",
          height: "100vh",
          position: "sticky",
          top: 0,
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0 8px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              background: "#2563eb",
              display: "flex",
              border: "1px solid #ffffff",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              flexShrink: 0,
            }}
          >
            🎓
          </div>
          <span style={{ fontSize: "15px", fontWeight: 700 }}>
            SPMB TEST <br />
            <span
              style={{ color: "#5fff7a", fontWeight: 700, fontSize: "13px" }}
            >
              SMK DIPONEGORO
            </span>
          </span>
        </div>

        {["Dashboard", "Peserta", "Gelombang", "Ranking"].map((item) => (
          <div
            key={item}
            onClick={() => setActiveMenu(item)}
            style={{
              padding: "11px 12px",
              borderRadius: "8px",
              marginBottom: "4px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: 500,
              background:
                activeMenu === item
                  ? "linear-gradient(135deg,#2563eb,#3b82f6)"
                  : "transparent",

              color: activeMenu === item ? "#ffffff" : "rgba(255,255,255,.70)",
              transition: "background .15s ease",
            }}
          >
            {item}
          </div>
        ))}
        <div
          style={{
            marginTop: "auto",
            fontSize: "11px",
            color: "rgba(255,255,255,.4)",
            padding: "0 8px",
          }}
        >
          SPMB-APP v1.0
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "3px 36px",
          overflowY: "auto",
          height: "100vh",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg,#111827,#1f2937)",
            color: "white",
            padding: "20px 30px",
            borderRadius: "20px",
            marginBottom: "15px",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "25px",
              fontWeight: 800,
            }}
          >
            Sistem Informasi Manajemen Tes SPMB
          </h2>

          <p
            style={{
              opacity: 0.8,
              marginTop: "5px",
              fontSize: "14px",
            }}
          >
            Monitoring realtime seluruh peserta tes
          </p>
        </div>
        <div
          style={{
            marginBottom: "20px",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "28px",
              fontWeight: 800,
              color: "#111827",
            }}
          >
            {activeMenu}
          </h1>

          <p
            style={{
              color: "#6b7280",
              marginTop: "6px",
              fontSize: "14px",
            }}
          >
            {activeMenu === "Dashboard" &&
              "Ringkasan statistik dan kontrol tes"}

            {activeMenu === "Peserta" && "Monitoring peserta secara realtime"}

            {activeMenu === "Gelombang" && "Manajemen dan riwayat gelombang"}

            {activeMenu === "Ranking" && "Peringkat hasil psikotes siswa"}
          </p>
        </div>

        {/* STAT CARDS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          {[
            {
              label: "Total Peserta",
              value: students.length,
              color: "#111827",
            },
            {
              label: "Menunggu",
              value: waitingStudents.length,
              color: "#d97706",
            },
            {
              label: "Sedang Tes",
              value: runningStudents.length,
              color: "#16a34a",
            },
            {
              label: "Selesai",
              value: finishedStudents.length,
              color: "#2563eb",
            },
          ].map((card) => (
            <div
              key={card.label}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "18px 20px",
                boxShadow: "0 1px 3px rgba(0,0,0,.04)",
              }}
            >
              <span
                style={{ fontSize: "13px", color: "#6b7280", fontWeight: 500 }}
              >
                {card.label}
              </span>
              <div
                style={{
                  fontSize: "30px",
                  fontWeight: 700,
                  color: card.color,
                  marginTop: "6px",
                }}
              >
                {card.value}
              </div>
            </div>
          ))}
        </div>

        {/* ACTION BUTTONS */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "32px" }}>
          <button
            disabled={starting}
            onClick={handleStart}
            style={{
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "13px 24px",
              fontWeight: 600,
              fontSize: "14px",
              cursor: starting ? "not-allowed" : "pointer",
              opacity: starting ? 0.7 : 1,
            }}
          >
            {starting ? "Memulai..." : "▶ Mulai Tes"}
          </button>
          <button
            onClick={handleFinishSession}
            style={{
              background: "#fff",
              color: "#dc2626",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              padding: "13px 24px",
              fontWeight: 600,
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Selesaikan Gelombang
          </button>
        </div>

        {/* SESSION AKTIF */}
        {activeMenu === "Dashboard" && (
          <>
            {activeSession && (
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "14px",
                  padding: "20px",
                  marginBottom: "28px",
                  boxShadow: "0 1px 3px rgba(0,0,0,.04)",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    background: "#eff6ff",
                    color: "#2563eb",
                    fontSize: "12px",
                    fontWeight: 700,
                    padding: "4px 12px",
                    borderRadius: "999px",
                    marginBottom: "10px",
                  }}
                >
                  SESSION AKTIF
                </span>
                <h3
                  style={{
                    margin: "6px 0",
                    fontSize: "17px",
                    color: "#111827",
                  }}
                >
                  Gelombang {activeSession.sessionNumber}
                </h3>
                <p
                  style={{
                    margin: "4px 0",
                    fontSize: "13px",
                    color: "#6b7280",
                  }}
                >
                  Status:{" "}
                  <strong style={{ color: "#111827" }}>
                    {activeSession.status}
                  </strong>
                </p>
                <p
                  style={{
                    margin: "4px 0",
                    fontSize: "13px",
                    color: "#6b7280",
                  }}
                >
                  Peserta:{" "}
                  <strong style={{ color: "#111827" }}>
                    {activeSession.participantCount}
                  </strong>
                </p>
              </div>
            )}
          </>
        )}

        {/* RANKING */}
        {activeMenu === "Ranking" && (
          <>
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "22px",
                marginBottom: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <h2
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    margin: 0,
                    color: "#111827",
                  }}
                >
                  Ranking Hasil Tes
                </h2>

                <button
                  onClick={exportRankingToExcel}
                  style={{
                    background: "#16a34a",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 16px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  📊 Export Excel
                </button>
              </div>

              {ranking.length === 0 && (
                <p style={{ fontSize: "13px", color: "#9ca3af" }}>
                  Belum ada peserta yang selesai.
                </p>
              )}

              {ranking.map((student, index) => (
                <div
                  key={student.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderBottom:
                      index !== ranking.length - 1
                        ? "1px solid #f1f3f5"
                        : "none",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        background: index === 0 ? "#fef3c7" : "#f3f4f6",
                        color: index === 0 ? "#d97706" : "#6b7280",
                        fontSize: "12px",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#111827",
                        }}
                      >
                        {student.nama}
                      </div>
                      <div style={{ fontSize: "12px", color: "#6b7280" }}>
                        {student.asalSmp} · Benar {student.correct || 0}/
                        {student.totalQuestions || 0}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: "16px",
                      fontWeight: 700,
                      color: "#16a34a",
                    }}
                  >
                    {student.score || 0}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* RIWAYAT GELOMBANG */}
        {activeMenu === "Gelombang" && (
          <>
            <div style={{ marginBottom: "24px" }}>
              <h2
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  margin: "0 0 14px",
                  color: "#111827",
                }}
              >
                Riwayat Gelombang
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "12px",
                }}
              >
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    style={{
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "16px",
                      boxShadow: "0 1px 3px rgba(0,0,0,.04)",
                    }}
                  >
                    <h3
                      style={{
                        margin: "0 0 8px",
                        fontSize: "14px",
                        color: "#111827",
                      }}
                    >
                      Gelombang {session.sessionNumber}
                    </h3>
                    <p
                      style={{
                        margin: "2px 0",
                        fontSize: "13px",
                        color: "#6b7280",
                      }}
                    >
                      Status: {session.status}
                    </p>
                    <p
                      style={{
                        margin: "2px 0",
                        fontSize: "13px",
                        color: "#6b7280",
                      }}
                    >
                      Peserta: {session.participantCount}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* MONITORING PESERTA */}
        {activeMenu === "Peserta" && (
          <>
            {" "}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "18px",
                  gap: "12px",
                }}
              >
                <h2
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    margin: 0,
                    color: "#111827",
                  }}
                >
                  Monitoring Peserta
                </h2>

                <input
                  type="text"
                  placeholder="Cari nama atau asal sekolah..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  style={{
                    width: "320px",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "10px",
                    outline: "none",
                    fontSize: "14px",
                    background: "#fff",
                  }}
                />
              </div>

              {filteredStudents.length === 0 && (
                <div
                  style={{
                    background: "#fff",
                    padding: "30px",
                    borderRadius: "12px",
                    textAlign: "center",
                    color: "#6b7280",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  Peserta tidak ditemukan
                </div>
              )}
              {filteredStudents.map((student) => {
                const statusColor =
                  student.status === "running"
                    ? { bg: "#dcfce7", text: "#16a34a" }
                    : student.status === "finished"
                      ? { bg: "#dbeafe", text: "#2563eb" }
                      : { bg: "#fef3c7", text: "#d97706" };

                return (
                  <div
                    key={student.id}
                    style={{
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "18px 20px",
                      marginBottom: "12px",
                      boxShadow: "0 1px 3px rgba(0,0,0,.04)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "8px",
                      }}
                    >
                      <div>
                        <h3
                          style={{
                            margin: 0,
                            fontSize: "15px",
                            color: "#111827",
                          }}
                        >
                          {student.nama}
                        </h3>
                        <p
                          style={{
                            margin: "2px 0 0",
                            fontSize: "13px",
                            color: "#6b7280",
                          }}
                        >
                          {student.asalSmp}
                        </p>
                      </div>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: statusColor.bg,
                          color: statusColor.text,
                          textTransform: "uppercase",
                        }}
                      >
                        {student.status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "12px",
                        color: "#6b7280",
                        marginBottom: "8px",
                      }}
                    >
                      <span>Soal {student.currentQuestion || 0} / 50</span>
                      <span>Pelanggaran: {student.tabSwitchCount || 0}</span>
                    </div>

                    <div
                      style={{
                        width: "100%",
                        height: "8px",
                        background: "#e5e7eb",
                        borderRadius: "20px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${((student.currentQuestion || 0) / 50) * 100}%`,
                          height: "100%",
                          background: "#2563eb",
                          borderRadius: "20px",
                          transition: "width .3s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
