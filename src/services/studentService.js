import { auth, db } from "../firebase/config";

import { signInAnonymously } from "firebase/auth";
// import { assignSession } from "./sessionService";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export const registerStudent = async (nama, asalSmp) => {
  const userCredential = await signInAnonymously(auth);

  const uid = userCredential.user.uid;

  await setDoc(doc(db, "students", uid), {
    nama,
    asalSmp,
    status: "waiting",
    sessionId: null,
    currentQuestion: 0,
    finished: false,
    joinedAt: serverTimestamp(),
    lastActivity: serverTimestamp(),
  });

  localStorage.setItem("studentUID", uid);

  return uid;
};
