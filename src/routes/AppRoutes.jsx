import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/student/Login";
import WaitingRoom from "../pages/student/WaitingRoom";
import Exam from "../pages/student/Exam";
import Finished from "../pages/student/Finished";
import QuestionImport from "../pages/admin/QuestionImport";
import DashboardTeacher from "../pages/teacher/DashboardTeacher";
import DashboardAdmin from "../pages/admin/DashboardAdmin";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/waiting" element={<WaitingRoom />} />
        <Route path="/exam" element={<Exam />} />
        <Route path="/finished" element={<Finished />} />

        <Route path="/teacher" element={<DashboardTeacher />} />
        <Route path="/admin" element={<DashboardAdmin />} />
        <Route path="/admin/questions" element={<QuestionImport />} />
      </Routes>
    </BrowserRouter>
  );
}
