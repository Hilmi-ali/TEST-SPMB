import { useEffect, useState } from "react";

import {
  collection,
  getDocs,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { calculateScore } from "../../services/scoringService";

import { db } from "../../firebase/config";

export default function Exam() {
  const [questions, setQuestions] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  const [timeLeft, setTimeLeft] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // =====================
  // Load Student
  // =====================
  useEffect(() => {
    const uid = localStorage.getItem("studentUID");

    if (!uid) return;

    const unsubscribe = onSnapshot(doc(db, "students", uid), (snap) => {
      if (snap.exists()) {
        setStudent(snap.data());
      }
    });

    return () => unsubscribe();
  }, []);

  // =====================
  // Load Questions
  // =====================
  useEffect(() => {
    const loadQuestions = async () => {
      const snapshot = await getDocs(collection(db, "questions"));

      const data = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .sort((a, b) => a.nomor - b.nomor);

      setQuestions(data);
      setLoading(false);
    };

    loadQuestions();
  }, []);

  // useEffect(() => {
  //   if (document.documentElement.requestFullscreen) {
  //     document.documentElement.requestFullscreen();
  //   }
  // }, []);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();

      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);

    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        console.log("Peserta pindah tab");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const currentQuestion =
    student && questions.length > 0
      ? questions[student.currentQuestion || 0]
      : null;

  const isFinished = student && student.currentQuestion >= questions.length;

  // =====================
  // Reset Timer Saat Ganti Soal
  // =====================
  useEffect(() => {
    if (!currentQuestion) return;
    if (!student) return;

    setAnswered(false);
    setSubmitting(false);

    const duration = currentQuestion.durasi || 40;

    if (!student.questionStartTime) {
      setTimeLeft(duration);
      return;
    }

    const elapsed = Math.floor((Date.now() - student.questionStartTime) / 1000);

    const remaining = Math.max(duration - elapsed, 0);

    setTimeLeft(remaining);
  }, [student?.currentQuestion, currentQuestion]);

  // =====================
  // Countdown
  // =====================
  useEffect(() => {
    if (!currentQuestion) return;

    if (timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, currentQuestion]);

  // =====================
  // Auto Next
  // =====================
  const autoNextQuestion = async () => {
    try {
      const uid = localStorage.getItem("studentUID");

      if (!uid || !student) return;

      const questionNumber = student.currentQuestion + 1;

      const currentAnswers = student.answers || {};

      // soal terakhir
      // soal terakhir
      if (student.currentQuestion + 1 >= questions.length) {
        const finalAnswers = {
          ...currentAnswers,
          [questionNumber]: null,
        };

        const result = await calculateScore(finalAnswers);

        await updateDoc(doc(db, "students", uid), {
          answers: finalAnswers,
          correct: result.correct,
          totalQuestions: result.total,
          score: result.score,
          finished: true,
          status: "finished",
          currentQuestion: questions.length,
        });

        return;
      }

      await updateDoc(doc(db, "students", uid), {
        answers: {
          ...currentAnswers,
          [questionNumber]: null,
        },

        currentQuestion: student.currentQuestion + 1,

        questionStartTime: Date.now(),
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!currentQuestion) return;

    if (answered) return;

    if (timeLeft !== 0) return;

    const timeout = setTimeout(() => {
      autoNextQuestion();
    }, 500);

    return () => clearTimeout(timeout);
  }, [timeLeft, answered, currentQuestion]);

  // =====================
  // Jawab Soal
  // =====================
  const handleAnswer = async (selectedOption) => {
    try {
      if (answered) return;
      if (submitting) return;

      setAnswered(true);
      setSubmitting(true);

      const uid = localStorage.getItem("studentUID");

      if (!uid || !student) return;

      const questionNumber = student.currentQuestion + 1;

      const currentAnswers = student.answers || {};

      if (student.currentQuestion + 1 >= questions.length) {
        const finalAnswers = {
          ...currentAnswers,
          [questionNumber]: selectedOption,
        };

        const result = await calculateScore(finalAnswers);

        await updateDoc(doc(db, "students", uid), {
          answers: finalAnswers,
          correct: result.correct,
          totalQuestions: result.total,
          score: result.score,
          finished: true,
          status: "finished",
          currentQuestion: questions.length,
        });

        return;
      }

      await updateDoc(doc(db, "students", uid), {
        answers: {
          ...currentAnswers,
          [questionNumber]: selectedOption,
        },

        currentQuestion: student.currentQuestion + 1,

        questionStartTime: Date.now(),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // =====================
  // RETURN SECTION
  // =====================

  if (loading || !student) {
    return <h2>Loading...</h2>;
  }

  if (isFinished) {
    return (
      <div
        style={{
          textAlign: "center",
          marginTop: "100px",
        }}
      >
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#f3f4f6",
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "50px",
              borderRadius: "25px",
              textAlign: "center",
              boxShadow: "0 10px 30px rgba(0,0,0,.08)",
            }}
          >
            <h1
              style={{
                color: "#16a34a",
              }}
            >
              ✓ Tes Selesai
            </h1>

            <p>Jawaban berhasil disimpan ke sistem.</p>

            <p>Silakan menunggu instruksi panitia.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return <h2>Loading Soal...</h2>;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f5f7",
        fontFamily: "Inter, sans-serif",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
        }}
      >
        {/* <div
          style={{
            width: "100%",
            height: "12px",
            background: "#ddd",
            borderRadius: "20px",
            overflow: "hidden",
            marginBottom: "20px",
          }}
        > */}
        <div
          style={{
            background: "#fff",
            padding: "18px 24px",
            borderRadius: "16px",
            marginBottom: "24px",
            boxShadow: "0 2px 8px rgba(0,0,0,.04)",
            border: "1px solid #eef0f3",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "10px",
            }}
          >
            <span
              style={{ fontSize: "14px", color: "#6b7280", fontWeight: 500 }}
            >
              Progress Tes
            </span>

            <strong style={{ fontSize: "14px", color: "#111827" }}>
              {student.currentQuestion + 1} / {questions.length}
            </strong>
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
                width: `${
                  ((student.currentQuestion + 1) / questions.length) * 100
                }%`,
                height: "100%",
                background: "#2563eb",
                borderRadius: "20px",
                transition: "width .4s ease",
              }}
            />
          </div>
        </div>
        {/* </div> */}

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "25px",
          }}
        >
          <div
            style={{
              width: "110px",
              height: "110px",
              borderRadius: "50%",
              background: timeLeft <= 10 ? "#fef2f2" : "#eff6ff",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              border:
                timeLeft <= 10 ? "3px solid #ef4444" : "3px solid #2563eb",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                letterSpacing: "0.06em",
                color: timeLeft <= 10 ? "#ef4444" : "#2563eb",
                fontWeight: 600,
                marginBottom: "2px",
              }}
            >
              WAKTU
            </span>

            <div
              style={{
                fontSize: "32px",
                fontWeight: 700,
                color: timeLeft <= 10 ? "#ef4444" : "#111827",
                lineHeight: 1,
              }}
            >
              {timeLeft}
            </div>
          </div>
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "28px",
            marginBottom: "20px",
            border: "1px solid #eef0f3",
            boxShadow: "0 2px 10px rgba(0,0,0,.04)",
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: "#eff6ff",
              color: "#2563eb",
              padding: "6px 14px",
              borderRadius: "999px",
              marginBottom: "16px",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Soal {student.currentQuestion + 1}
          </div>

          <h2
            style={{
              fontSize: "20px",
              lineHeight: "1.6",
              color: "#111827",
              fontWeight: 600,
              margin: 0,
            }}
          >
            {currentQuestion.soal}
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {["A", "B", "C", "D", "E"].map((option) => (
            <button
              key={option}
              disabled={answered}
              onClick={() => handleAnswer(option)}
              style={{
                width: "100%",
                padding: "16px 18px",
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                background: "#fff",
                textAlign: "left",
                fontSize: "15px",
                fontWeight: 500,
                color: "#111827",
                cursor: answered ? "not-allowed" : "pointer",
                opacity: answered ? 0.6 : 1,
                transition: "all .15s ease",
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
              onMouseEnter={(e) => {
                if (!answered) {
                  e.currentTarget.style.borderColor = "#2563eb";
                  e.currentTarget.style.background = "#f8faff";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e5e7eb";
                e.currentTarget.style.background = "#fff";
              }}
            >
              <span
                style={{
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                  borderRadius: "50%",
                  background: "#eff6ff",
                  color: "#2563eb",
                  fontSize: "13px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {option}.
              </span>

              <span>{currentQuestion[`pilihan${option}`]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
