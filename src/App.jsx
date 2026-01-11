import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Home from "./pages/Home";
import BehavioralInterview from "./pages/BehavioralInterview";
import TechnicalInterview from "./pages/TechnicalInterview";
import Results from "./pages/Results";
import History from "./pages/History";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/interview/behavioral"
            element={<BehavioralInterview />}
          />
          <Route path="/interview/technical" element={<TechnicalInterview />} />
          <Route path="/results" element={<Results />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
