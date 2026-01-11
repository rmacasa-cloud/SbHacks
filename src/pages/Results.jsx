import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";
import { saveToHistory } from "../utils/history";

export default function Results() {
  const { darkMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const { evaluations, type, fromHistory } = location.state || {};
  const [overallScore, setOverallScore] = useState(0);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const hasSavedRef = useRef(false);

  useEffect(() => {
    if (!evaluations || evaluations.length === 0) {
      navigate("/");
      return;
    }

    const total = evaluations.reduce(
      (sum, e) => sum + (e.evaluation?.score || 0),
      0
    );
    const avg = Math.round(total / evaluations.length);
    setOverallScore(avg);

    // Save to history only once, and not if viewing from history
    if (!fromHistory && !hasSavedRef.current) {
      saveToHistory({ evaluations, type });
      hasSavedRef.current = true;
    }

    // Animate score
    let current = 0;
    const increment = avg / 30;
    const timer = setInterval(() => {
      current += increment;
      if (current >= avg) {
        setAnimatedScore(avg);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.round(current));
      }
    }, 50);

    // Show content with delay
    setTimeout(() => setShowContent(true), 500);

    return () => clearInterval(timer);
  }, [evaluations, type, navigate, fromHistory]);

  if (!evaluations || evaluations.length === 0) {
    return null;
  }

  const isTechnical = type === "technical";
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (animatedScore / 10) * circumference;

  const getScoreColor = (score) => {
    if (score >= 8)
      return {
        text: isDark ? "text-green-400" : "text-green-600",
        bg: "bg-green-500",
        gradient: "from-green-400 to-emerald-500",
      };
    if (score >= 6)
      return {
        text: isDark ? "text-blue-400" : "text-blue-600",
        bg: "bg-blue-500",
        gradient: "from-blue-400 to-indigo-500",
      };
    if (score >= 4)
      return {
        text: isDark ? "text-orange-400" : "text-orange-600",
        bg: "bg-orange-500",
        gradient: "from-orange-400 to-amber-500",
      };
    return {
      text: isDark ? "text-red-400" : "text-red-600",
      bg: "bg-red-500",
      gradient: "from-red-400 to-rose-500",
    };
  };

  const scoreColors = getScoreColor(overallScore);

  return (
    <div className="min-h-screen bg-apple-gradient">
      {/* Decorative blobs */}
      <div className="blob blob-green w-80 h-80 top-10 right-20 fixed opacity-20" />
      <div className="blob blob-blue w-64 h-64 bottom-20 left-10 fixed opacity-15" />

      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-gray-200/50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="font-medium">Home</span>
          </button>

          <div className="flex items-center gap-3">
            <span
              className={`pill-apple-${
                isTechnical ? "blue" : "green"
              } text-xs font-semibold`}
            >
              {isTechnical ? "Technical" : "Behavioral"} Results
            </span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-12 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header Section */}
          <div
            className="text-center mb-12 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}
          >
            <div className="inline-flex items-center gap-2 mb-6">
              <span className="text-4xl">🎉</span>
            </div>
            <h1 className="heading-apple-large text-gray-900 mb-4">
              Interview Complete!
            </h1>
            <p className="text-apple-body text-lg">
              Here's your detailed performance analysis
            </p>
          </div>

          {/* Score Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* Main Score */}
            <div
              className="card-apple p-8 text-center opacity-0 animate-fadeInUp"
              style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}
            >
              <p className="text-sm font-medium text-gray-500 mb-4">
                Overall Score
              </p>
              <div className="relative inline-flex items-center justify-center mb-4">
                <svg className="w-32 h-32" viewBox="0 0 120 120">
                  <circle className="score-circle-bg" cx="60" cy="60" r="54" />
                  <circle
                    className="score-circle-fill"
                    cx="60"
                    cy="60"
                    r="54"
                    style={{
                      strokeDasharray: circumference,
                      strokeDashoffset: strokeDashoffset,
                      stroke:
                        overallScore >= 8
                          ? "#34c759"
                          : overallScore >= 6
                          ? "#0071e3"
                          : overallScore >= 4
                          ? "#ff9500"
                          : "#ff3b30",
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-4xl font-bold ${scoreColors.text}`}>
                    {animatedScore}
                  </span>
                  <span className="text-lg text-gray-400 ml-1">/10</span>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                {overallScore >= 8
                  ? "Excellent performance!"
                  : overallScore >= 6
                  ? "Good job, keep improving!"
                  : overallScore >= 4
                  ? "Room for improvement"
                  : "Keep practicing!"}
              </p>
            </div>

            {/* Questions Answered */}
            <div
              className="card-apple p-8 text-center opacity-0 animate-fadeInUp"
              style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}
            >
              <p className="text-sm font-medium text-gray-500 mb-4">
                Questions Completed
              </p>
              <div className="flex items-center justify-center mb-4">
                <span className="text-5xl font-bold text-gray-900">
                  {evaluations.length}
                </span>
              </div>
              <div className="flex justify-center gap-1">
                {evaluations.map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full bg-gradient-to-br ${scoreColors.gradient}`}
                    style={{ animationDelay: `${0.5 + i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>

            {/* Interview Type */}
            <div
              className="card-apple p-8 text-center opacity-0 animate-fadeInUp"
              style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}
            >
              <p className="text-sm font-medium text-gray-500 mb-4">
                Interview Type
              </p>
              <div
                className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${
                  isTechnical
                    ? "from-blue-400 to-indigo-500"
                    : "from-green-400 to-emerald-500"
                } flex items-center justify-center`}
              >
                {isTechnical ? (
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
                    />
                  </svg>
                )}
              </div>
              <p className="text-lg font-semibold text-gray-900 capitalize">
                {type}
              </p>
            </div>
          </div>

          {/* Detailed Evaluations */}
          {showContent &&
            evaluations.map((item, index) => (
              <div
                key={index}
                className="card-apple p-8 mb-8 opacity-0 animate-fadeInUp"
                style={{
                  animationDelay: `${0.5 + index * 0.1}s`,
                  animationFillMode: "forwards",
                }}
              >
                {/* Question Header */}
                <div
                  className={`flex items-start justify-between mb-6 pb-6 border-b ${
                    isDark ? "border-gray-700" : "border-gray-100"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="pill-apple text-xs">
                        {isTechnical
                          ? "Coding Question"
                          : `Question ${index + 1}`}
                      </span>
                      <div
                        className={`flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r ${
                          getScoreColor(item.evaluation?.score || 0).gradient
                        }`}
                      >
                        <span className="text-white font-bold text-sm">
                          {item.evaluation?.score || 0}
                        </span>
                        <span className="text-white/70 text-xs">/10</span>
                      </div>
                    </div>
                    <h2 className="heading-apple-small text-gray-900">
                      {item.question}
                    </h2>
                  </div>
                </div>

                {/* Overall Assessment */}
                {item.evaluation?.overall && (
                  <div
                    className={`mb-8 p-5 rounded-2xl border ${
                      isDark
                        ? "bg-blue-900/20 border-blue-800/30"
                        : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            isDark ? "text-blue-300" : "text-blue-900"
                          } mb-1`}
                        >
                          Overall Assessment
                        </p>
                        <p
                          className={`${
                            isDark ? "text-blue-200" : "text-blue-800"
                          } leading-relaxed`}
                        >
                          {item.evaluation.overall}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Technical: Show Code */}
                {isTechnical && item.code && (
                  <div className="mb-8 rounded-2xl overflow-hidden">
                    <div className="bg-gray-900 px-4 py-3 flex items-center justify-between border-b border-gray-800">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                        </div>
                        <span className="text-gray-400 text-sm ml-2">
                          Your Code ({item.language})
                        </span>
                      </div>
                    </div>
                    <pre className="bg-gray-900 text-gray-100 p-4 text-sm font-mono overflow-x-auto whitespace-pre-wrap">
                      {item.code}
                    </pre>
                  </div>
                )}

                {/* Response/Explanation */}
                <div
                  className={`mb-8 ${
                    isDark ? "bg-gray-800" : "bg-gray-50"
                  } rounded-2xl p-5`}
                >
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    {isTechnical ? "Your Explanation" : "Your Response"}
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    {isTechnical ? item.explanation : item.response}
                  </p>
                </div>

                {/* Feedback Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Content/Code Strengths */}
                  {item.evaluation?.contentStrengths?.length > 0 && (
                    <div
                      className={`${
                        isDark
                          ? "bg-green-900/20 border-green-800/30"
                          : "bg-green-50 border-green-100"
                      } rounded-2xl p-6 border`}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <h3
                          className={`font-semibold ${
                            isDark ? "text-green-300" : "text-green-900"
                          }`}
                        >
                          {isTechnical ? "Code Strengths" : "Content Strengths"}
                        </h3>
                      </div>
                      <ul className="space-y-3">
                        {item.evaluation.contentStrengths.map((strength, i) => (
                          <li
                            key={i}
                            className={`flex items-start gap-2 ${
                              isDark ? "text-green-200" : "text-green-800"
                            }`}
                          >
                            <span
                              className={`${
                                isDark ? "text-green-400" : "text-green-500"
                              } mt-1`}
                            >
                              ✓
                            </span>
                            <span className="text-sm leading-relaxed">
                              {strength}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Content/Code Improvements */}
                  {item.evaluation?.contentImprovements?.length > 0 && (
                    <div
                      className={`${
                        isDark
                          ? "bg-orange-900/20 border-orange-800/30"
                          : "bg-orange-50 border-orange-100"
                      } rounded-2xl p-6 border`}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <h3
                          className={`font-semibold ${
                            isDark ? "text-orange-300" : "text-orange-900"
                          }`}
                        >
                          {isTechnical
                            ? "Code Improvements"
                            : "Content Improvements"}
                        </h3>
                      </div>
                      <ul className="space-y-3">
                        {item.evaluation.contentImprovements.map(
                          (improvement, i) => (
                            <li
                              key={i}
                              className={`flex items-start gap-2 ${
                                isDark ? "text-orange-200" : "text-orange-800"
                              }`}
                            >
                              <span
                                className={`${
                                  isDark ? "text-orange-400" : "text-orange-500"
                                } mt-1`}
                              >
                                →
                              </span>
                              <span className="text-sm leading-relaxed">
                                {improvement}
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                  {/* Delivery/Explanation Strengths */}
                  {item.evaluation?.deliveryStrengths?.length > 0 && (
                    <div
                      className={`${
                        isDark
                          ? "bg-blue-900/20 border-blue-800/30"
                          : "bg-blue-50 border-blue-100"
                      } rounded-2xl p-6 border`}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                          </svg>
                        </div>
                        <h3
                          className={`font-semibold ${
                            isDark ? "text-blue-300" : "text-blue-900"
                          }`}
                        >
                          {isTechnical
                            ? "Explanation Strengths"
                            : "Delivery Strengths"}
                        </h3>
                      </div>
                      <ul className="space-y-3">
                        {item.evaluation.deliveryStrengths.map(
                          (strength, i) => (
                            <li
                              key={i}
                              className={`flex items-start gap-2 ${
                                isDark ? "text-blue-200" : "text-blue-800"
                              }`}
                            >
                              <span
                                className={`${
                                  isDark ? "text-blue-400" : "text-blue-500"
                                } mt-1`}
                              >
                                ✓
                              </span>
                              <span className="text-sm leading-relaxed">
                                {strength}
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                  {/* Delivery/Explanation Improvements */}
                  {item.evaluation?.deliveryImprovements?.length > 0 && (
                    <div
                      className={`${
                        isDark
                          ? "bg-purple-900/20 border-purple-800/30"
                          : "bg-purple-50 border-purple-100"
                      } rounded-2xl p-6 border`}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <h3
                          className={`font-semibold ${
                            isDark ? "text-purple-300" : "text-purple-900"
                          }`}
                        >
                          {isTechnical
                            ? "Explanation Improvements"
                            : "Delivery Improvements"}
                        </h3>
                      </div>
                      <ul className="space-y-3">
                        {item.evaluation.deliveryImprovements.map(
                          (improvement, i) => (
                            <li
                              key={i}
                              className={`flex items-start gap-2 ${
                                isDark ? "text-purple-200" : "text-purple-800"
                              }`}
                            >
                              <span
                                className={`${
                                  isDark ? "text-purple-400" : "text-purple-500"
                                } mt-1`}
                              >
                                →
                              </span>
                              <span className="text-sm leading-relaxed">
                                {improvement}
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}

          {/* Action Buttons */}
          <div
            className="flex flex-col sm:flex-row gap-4 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}
          >
            <button
              onClick={() => navigate("/")}
              className="flex-1 btn-apple bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 text-lg py-4"
            >
              Start New Interview
            </button>
            <button
              onClick={() => navigate("/history")}
              className={`flex-1 btn-apple ${
                isDark
                  ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              } text-lg py-4`}
            >
              View History
            </button>
            <button
              onClick={() =>
                navigate(`/interview/${type}?count=${evaluations.length}`)
              }
              className={`flex-1 btn-apple ${
                isDark
                  ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              } text-lg py-4`}
            >
              Practice Again
            </button>
          </div>

          {/* Footer */}
          <div
            className="mt-12 text-center opacity-0 animate-fadeIn"
            style={{ animationDelay: "1s", animationFillMode: "forwards" }}
          >
            <p className="text-apple-caption mb-2">
              Built for SB Hacks XII • Deepgram Challenge
            </p>
            <p className="text-xs text-gray-400">
              Powered by Deepgram Nova-3 STT • Aura TTS • OpenAI
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
