import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

export default function Home() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [numQuestions, setNumQuestions] = useState(3);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeText, setResumeText] = useState('');

  const handleStartWithResume = () => {
    if (resumeText.trim().length > 50) {
      sessionStorage.setItem('resumeText', resumeText.trim());
      navigate(`/interview/behavioral?count=${numQuestions}&mode=resume`);
    }
  };

  const handleStartWithoutResume = () => {
    sessionStorage.removeItem('resumeText');
    setShowResumeModal(false);
    navigate(`/interview/behavioral?count=${numQuestions}`);
  };

  return (
    <div className="min-h-screen bg-apple-gradient overflow-hidden">
      {/* Decorative blobs */}
      <div className="blob blob-blue w-96 h-96 top-0 right-0 fixed opacity-30" />
      <div className="blob blob-purple w-80 h-80 bottom-20 left-10 fixed opacity-20" />

      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-gray-200/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-gray-900">TalkThrough</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/history")} className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all hover:bg-gray-100">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="hidden sm:inline">History</span>
            </button>
            <span className="text-apple-caption hidden sm:block">AI Interview Coach</span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="heading-apple-hero mb-6 opacity-0 animate-fadeInUp" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
            Master Your<br />
            <span className="gradient-text-blue">Interview Skills</span>
          </h1>
          <p className="text-apple-body text-xl max-w-2xl mx-auto mb-12 opacity-0 animate-fadeInUp" style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}>
            Practice behavioral and technical interviews with real-time AI feedback. Speak naturally, get instant coaching, and build confidence.
          </p>
        </div>
      </section>

      {/* Interview Type Cards */}
      <section className="px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Behavioral Interview Card */}
            <div
              className="card-apple p-8 cursor-pointer opacity-0 animate-fadeInUp group"
              style={{ animationDelay: "0.5s", animationFillMode: "forwards" }}
              onMouseEnter={() => setHoveredCard("behavioral")}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className={`relative h-48 mb-6 rounded-xl overflow-hidden ${isDark ? "bg-gradient-to-br from-green-900/30 to-emerald-900/40" : "bg-gradient-to-br from-green-50 to-emerald-100"}`}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="heading-apple-small text-gray-900">Behavioral Interview</h2>
                  <span className="pill-apple-green text-xs">STAR Method</span>
                </div>

                <p className="text-apple-body">
                  Practice answering common behavioral questions with AI that listens and responds naturally.
                </p>

                <div className={`pt-4 border-t ${isDark ? "border-gray-700" : "border-gray-100"}`}>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Number of questions</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        onClick={(e) => { e.stopPropagation(); setNumQuestions(num); }}
                        className={`w-11 h-11 rounded-xl font-semibold text-sm transition-apple ${
                          numQuestions === num
                            ? "bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-lg scale-105"
                            : isDark ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowResumeModal(true)}
                  className="w-full mt-4 btn-apple bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600"
                >
                  Start Practice
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Technical Interview Card */}
            <div
              className="card-apple p-8 cursor-pointer opacity-0 animate-fadeInUp group"
              style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}
              onClick={() => navigate("/interview/technical")}
              onMouseEnter={() => setHoveredCard("technical")}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className={`relative h-48 mb-6 rounded-xl overflow-hidden ${isDark ? "bg-gradient-to-br from-blue-900/30 to-indigo-900/40" : "bg-gradient-to-br from-blue-50 to-indigo-100"}`}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="heading-apple-small text-gray-900">Technical Interview</h2>
                  <span className="pill-apple-blue text-xs">LeetCode Style</span>
                </div>

                <p className="text-apple-body">
                  Solve coding problems while explaining your thought process out loud.
                </p>

                <button className="w-full mt-4 btn-apple bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700">
                  Start Coding
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t ${isDark ? "border-gray-800" : "border-gray-200/50"} py-8 px-6`}>
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-apple-caption mb-2">Built for SB Hacks XII • Deepgram Challenge</p>
        </div>
      </footer>

      {/* Resume Modal */}
      {showResumeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowResumeModal(false)} />
          
          <div className={`relative w-full max-w-lg ${isDark ? 'bg-gray-900' : 'bg-white'} rounded-3xl shadow-2xl overflow-hidden animate-scaleIn`}>
            <div className={`px-6 py-5 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Personalize Your Interview</h3>
                  <p className="text-sm text-gray-500 mt-1">Paste your resume for tailored questions</p>
                </div>
                <button onClick={() => setShowResumeModal(false)} className={`p-2 rounded-full ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}>
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="px-6 py-6">
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here...

Example:
John Smith
Software Engineer at Google

Experience:
- Led team of 5 engineers on cloud infrastructure project
- Built real-time data pipeline processing 1M events/sec
..."
                className={`w-full h-48 p-4 rounded-xl border ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'} resize-none focus:outline-none focus:ring-2 focus:ring-green-500`}
              />
              <p className="text-xs text-gray-500 mt-2">
                {resumeText.length > 0 ? `${resumeText.length} characters` : 'Tip: Copy text from your resume PDF or LinkedIn'}
              </p>
            </div>

            <div className={`px-6 py-5 ${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} flex gap-3`}>
              <button
                onClick={handleStartWithoutResume}
                className={`flex-1 btn-apple ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} text-gray-900`}
              >
                Skip - Use Standard Questions
              </button>
              <button
                onClick={handleStartWithResume}
                disabled={resumeText.trim().length < 50}
                className="flex-1 btn-apple bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start Personalized
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}