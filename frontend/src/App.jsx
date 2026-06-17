import React from "react";
import { Routes, Route } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import CategoryPage from "./pages/CategoryPage";
import JobDetail from "./pages/JobDetail";
import AdmitCards from "./pages/AdmitCards";
import Results from "./pages/Results";
import About from "./pages/About";
import Saved from "./pages/Saved";
import Resources from "./pages/Resources";
import Syllabus from "./pages/Syllabus";
import AnswerKeys from "./pages/AnswerKeys";

const App = () => (
  <div className="min-h-screen flex flex-col bg-white text-slate-900">
    <Navbar />
    <main className="flex-1">
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/category/:categoryName" element={<CategoryPage />} />
          <Route path="/job/:slug" element={<JobDetail />} />
          <Route path="/admit-card" element={<AdmitCards />} />
          <Route path="/results" element={<Results />} />
          <Route path="/syllabus" element={<Syllabus />} />
          <Route path="/answer-key" element={<AnswerKeys />} />
          <Route path="/about" element={<About />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/resources" element={<Resources />} />
        </Routes>
      </ErrorBoundary>
    </main>
    <Footer />
  </div>
);

export default App;
