// import { doc, runTransaction } from "firebase/firestore";

// import { db } from "../firebase/config";

// export const assignSession = async () => {
//   return await runTransaction(db, async (transaction) => {
//     for (let i = 1; i <= 5; i++) {
//       const ref = doc(db, "sessions", `session${i}`);
//       const snap = await transaction.get(ref);
//       const data = snap.data();
//       if (data.participantCount < 30) {
//         transaction.update(ref, {
//           participantCount: data.participantCount + 1,
//         });
//         return `session${i}`;
//       }
//     }
//     throw new Error("Semua session penuh");
//   });
// };

import { doc, updateDoc, serverTimestamp } from "firebase/firestore";

import { db } from "../firebase/config";

export const finishSession = async (sessionId) => {
  await updateDoc(doc(db, "sessions", sessionId), {
    status: "finished",

    endedAt: serverTimestamp(),
  });
};
