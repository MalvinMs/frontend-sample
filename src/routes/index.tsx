import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import FormList from "../pages/FormList";
import FormCreateEdit from "../pages/FormCreateEdit";
import FormDetail from "../pages/FormDetail";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/forms" replace />} />
        <Route path="/forms" element={<FormList />} />
        <Route path="/forms/create" element={<FormCreateEdit />} />
        <Route path="/forms/:id" element={<FormDetail />} />
        <Route path="/forms/:id/edit" element={<FormCreateEdit />} />
      </Routes>
    </BrowserRouter>
  );
}
