import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";
import {
  getHistory,
  deleteHistoryItem,
  clearHistory,
  formatDate,
} from "../utils/history";

export default function History() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState("all"); // 'all', 'technical', 'behavioral'
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const allHistory = getHistory();
    setHistory(allHistory);
  };

  const filteredHistory =
    filter === "all"
      ? history
      : history.filter((item) => item.type === filter);

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this interview result?")) {
      deleteHistoryItem(id);
      loadHistory();
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
    }
  };

  const handleClearAll = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all history? This cannot be undone."
      )
    ) {
      clearHistory();
      setHistory([]);
      setSelectedItem(null);
    }
  };

  const handleViewDetails = (item) => {
    navigate("/results", {
      state: {
        evaluations: item.evaluations,
        type: item.type,
        fromHistory: true,
      },
    });
  };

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

  return (
    <div className="min-h-screen bg-apple-gradient">
      {/* Decorative blobs */}
      <div className="blob blob-blue w-80 h-80 top-10 right-20 fixed opacity-20" />
      <div className="blob blob-purple w-64 h-64 bottom-20 left-10 fixed opacity-15" />

      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-gray-200/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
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
            <span className="pill-apple text-xs font-semibold">
              Interview History
            </span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div
            className="text-center mb-12 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}
          >
            <h1 className="heading-apple-large text-gray-900 mb-4">
              Interview History
            </h1>
            <p className="text-apple-body text-lg">
              Review your past interview performances
            </p>
          </div>

          {/* Filters and Actions */}
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}
          >
            <div className="flex gap-2">
              <button
                onClick={() => setFilter("all")}
                className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                  filter === "all"
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg"
                    : isDark
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter("technical")}
                className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                  filter === "technical"
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg"
                    : isDark
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Technical
              </button>
              <button
                onClick={() => setFilter("behavioral")}
                className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                  filter === "behavioral"
                    ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
                    : isDark
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Behavioral
              </button>
            </div>

            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="px-4 py-2 rounded-xl font-medium text-sm transition-all text-red-600 hover:bg-red-50"
              >
                Clear All
              </button>
            )}
          </div>

          {/* History List */}
          {filteredHistory.length === 0 ? (
            <div
              className="card-apple p-12 text-center opacity-0 animate-fadeInUp"
              style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="heading-apple-small text-gray-900 mb-2">
                No History Yet
              </h3>
              <p className="text-apple-body text-gray-600 mb-6">
                {filter === "all"
                  ? "Complete an interview to see your results here"
                  : `No ${filter} interviews found. Try a different filter.`}
              </p>
              <button
                onClick={() => navigate("/")}
                className="btn-apple bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700"
              >
                Start Interview
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHistory.map((item, index) => {
                const scoreColors = getScoreColor(item.overallScore);
                const isTechnical = item.type === "technical";

                return (
                  <div
                    key={item.id}
                    className="card-apple p-6 opacity-0 animate-fadeInUp cursor-pointer hover:shadow-lg transition-all"
                    style={{
                      animationDelay: `${0.3 + index * 0.05}s`,
                      animationFillMode: "forwards",
                    }}
                    onClick={() => handleViewDetails(item)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span
                            className={`pill-apple-${
                              isTechnical ? "blue" : "green"
                            } text-xs font-semibold`}
                          >
                            {isTechnical ? "Technical" : "Behavioral"}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(item.timestamp)}
                          </span>
                          {isTechnical && item.language && (
                            <span className="pill-apple text-xs">
                              {item.language}
                            </span>
                          )}
                          {isTechnical && item.topic && item.topic !== "N/A" && (
                            <span className="pill-apple text-xs">{item.topic}</span>
                          )}
                          {isTechnical &&
                            item.difficulty &&
                            item.difficulty !== "N/A" && (
                              <span
                                className={`pill-apple text-xs capitalize ${
                                  isDark ? "bg-gray-700" : "bg-gray-200"
                                }`}
                              >
                                {item.difficulty}
                              </span>
                            )}
                        </div>

                        <h3 className="heading-apple-small text-gray-900 mb-2">
                          {item.evaluations[0]?.question || "Interview Results"}
                        </h3>

                        <p className="text-apple-body text-gray-600 mb-4">
                          {item.evaluations.length} question
                          {item.evaluations.length > 1 ? "s" : ""} answered
                        </p>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-12 h-12 rounded-full bg-gradient-to-br ${scoreColors.gradient} flex items-center justify-center`}
                            >
                              <span className="text-white font-bold text-lg">
                                {item.overallScore}
                              </span>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Overall Score</p>
                              <p className={`text-sm font-semibold ${scoreColors.text}`}>
                                {item.overallScore}/10
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(item);
                          }}
                          className="px-4 py-2 rounded-xl font-medium text-sm bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-lg transition-all"
                        >
                          View Details
                        </button>
                        <button
                          onClick={(e) => handleDelete(item.id, e)}
                          className="p-2 rounded-xl text-red-600 hover:bg-red-50 transition-all"
                          title="Delete"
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
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stats Summary */}
          {history.length > 0 && (
            <div
              className="mt-12 grid md:grid-cols-3 gap-6 opacity-0 animate-fadeInUp"
              style={{ animationDelay: "0.5s", animationFillMode: "forwards" }}
            >
              <div className="card-apple p-6 text-center">
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Total Interviews
                </p>
                <p className="text-3xl font-bold text-gray-900">{history.length}</p>
              </div>
              <div className="card-apple p-6 text-center">
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Average Score
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {history.length > 0
                    ? Math.round(
                        history.reduce((sum, item) => sum + item.overallScore, 0) /
                          history.length
                      )
                    : 0}
                  /10
                </p>
              </div>
              <div className="card-apple p-6 text-center">
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Technical Interviews
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {history.filter((item) => item.type === "technical").length}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
