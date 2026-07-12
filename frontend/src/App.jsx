import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./LandingPage";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import SchemeEligibilityChecker from "./SchemeEligibilityChecker";
import ProcessGuide from "./ProcessGuide";
import DocumentExplainer from "./DocumentExplainer";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/eligibility-checker" element={<SchemeEligibilityChecker />} />
        <Route path="/process-guide" element={<ProcessGuide />} />
        <Route path="/document-explainer" element={<DocumentExplainer />} />
      </Routes>
    </BrowserRouter>
  );
}
