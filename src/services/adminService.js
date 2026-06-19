import { db } from "../firebase/config";

import {
  collection,
  getDocs,
  doc,
  getDoc,
  writeBatch,
  // setDoc,
  // updateDoc,
  serverTimestamp,
} from "firebase/firestore";

export const startExam = async () => {
  const examRef = doc(db, "exam", "current");
  const examSnap = await getDoc(examRef);
  const examData = examSnap.data();
  const nextSession = examData.lastSessionNumber + 1;
  const sessionId = `session_${nextSession}`;
  const studentsSnap = await getDocs(collection(db, "students"));
  const waitingStudents = studentsSnap.docs.filter(
    (d) => d.data().status === "waiting",
  );

  if (waitingStudents.length === 0) {
    throw new Error("Tidak ada peserta menunggu");
  }

  const batch = writeBatch(db);

  waitingStudents.forEach((student) => {
    batch.update(student.ref, {
      status: "running",
      sessionId,

      currentQuestion: 0,
      questionStartTime: Date.now(),
    });
  });

  batch.set(doc(db, "sessions", sessionId), {
    sessionNumber: nextSession,
    participantCount: waitingStudents.length,
    status: "running",
    startedAt: serverTimestamp(),
  });

  batch.update(examRef, {
    status: "running",
    activeSession: sessionId,
    lastSessionNumber: nextSession,
  });

  await batch.commit();
};
