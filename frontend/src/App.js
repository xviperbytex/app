import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AssessmentForm from "@/components/AssessmentForm";
import AssessmentList from "@/components/AssessmentList";
import AssessmentDetail from "@/components/AssessmentDetail";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AssessmentForm />} />
          <Route path="/assessments" element={<AssessmentList />} />
          <Route path="/assessments/:id" element={<AssessmentDetail />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" />
    </div>
  );
}

export default App;