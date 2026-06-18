import { collection, getDocs } from "firebase/firestore";

import { db } from "../firebase/config";

export const calculateScore = async (studentAnswers) => {
  const snapshot = await getDocs(collection(db, "questions"));

  const questions = snapshot.docs.map((doc) => doc.data());

  let correct = 0;

  questions.forEach((question) => {
    const answer = studentAnswers?.[question.nomor];

    if (answer === question.jawaban) {
      correct++;
    }
  });

  const score = Math.round((correct / questions.length) * 100);

  return {
    correct,
    total: questions.length,
    score,
  };
};
