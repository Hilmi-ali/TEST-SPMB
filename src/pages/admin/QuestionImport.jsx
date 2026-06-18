import { useState } from "react";

import * as XLSX from "xlsx";
import { writeBatch, doc } from "firebase/firestore";

import { db } from "../../firebase/config";

export default function QuestionImport() {
  const [questions, setQuestions] = useState([]);

  const handleFile = (e) => {
    const file = e.target.files[0];

    const reader = new FileReader();

    reader.onload = (evt) => {
      const data = evt.target.result;

      const workbook = XLSX.read(data, { type: "binary" });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];

      const json = XLSX.utils.sheet_to_json(sheet);

      setQuestions(json);

      console.log(json);
    };

    reader.readAsBinaryString(file);
  };

  const importQuestions = async () => {
    try {
      const batch = writeBatch(db);

      questions.forEach((q) => {
        const questionRef = doc(db, "questions", `q${q.nomor}`);

        batch.set(questionRef, {
          nomor: q.nomor,

          soal: q.soal,

          pilihanA: q.A,

          pilihanB: q.B,

          pilihanC: q.C,

          pilihanD: q.D,

          pilihanE: q.E,

          jawaban: q.jawaban,

          durasi: Number(q.durasi),

          createdAt: new Date(),
        });
      });

      await batch.commit();

      alert(`${questions.length} soal berhasil diimport`);
    } catch (err) {
      console.error(err);

      alert("Import gagal");
    }
  };

  return (
    <div>
      <h1>Import Soal</h1>

      <input type="file" accept=".xlsx,.xls" onChange={handleFile} />

      <p>Total Soal: {questions.length}</p>
      <button onClick={importQuestions} disabled={questions.length === 0}>
        UPLOAD SOAL
      </button>
    </div>
  );
}
