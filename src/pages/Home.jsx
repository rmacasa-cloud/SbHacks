import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

export default function Home() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [numQuestions, setNumQuestions] = useState(3);
  const [hoveredCard, setHoveredCard] = useState(null);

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
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </div>
            <span className="text-lg font-semibold text-gray-900">
              TalkThrough
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/history")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all hover:bg-gray-100"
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
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="hidden sm:inline">History</span>
            </button>
            <span className="text-apple-caption hidden sm:block">
              AI Interview Coach
            </span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div
            className="opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}
          >
            <span className="pill-apple-blue mb-6 inline-block"></span>
          </div>

          <h1
            className="heading-apple-hero mb-6 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}
          >
            Master Your
            <br />
            <span className="gradient-text-blue">Interview Skills</span>
          </h1>

          <p
            className="text-apple-body text-xl max-w-2xl mx-auto mb-12 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}
          >
            Practice behavioral and technical interviews with real-time AI
            feedback. Speak naturally, get instant coaching, and build
            confidence.
          </p>

          {/* Feature highlights */}
          <div
            className="flex flex-wrap justify-center gap-4 mb-16 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}
          >
            <div
              className={`flex items-center gap-2 px-4 py-2 ${
                isDark ? "bg-gray-800/60" : "bg-white/60"
              } backdrop-blur-sm rounded-full border border-gray-200/50`}
            >
              <svg
                className="w-5 h-5 text-blue-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm font-medium text-gray-700">
                Real-time Speech Recognition
              </span>
            </div>
            <div
              className={`flex items-center gap-2 px-4 py-2 ${
                isDark ? "bg-gray-800/60" : "bg-white/60"
              } backdrop-blur-sm rounded-full border border-gray-200/50`}
            >
              <svg
                className="w-5 h-5 text-green-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm font-medium text-gray-700">
                AI Voice Responses
              </span>
            </div>
            <div
              className={`flex items-center gap-2 px-4 py-2 ${
                isDark ? "bg-gray-800/60" : "bg-white/60"
              } backdrop-blur-sm rounded-full border border-gray-200/50`}
            >
              <svg
                className="w-5 h-5 text-purple-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm font-medium text-gray-700">
                Detailed Feedback
              </span>
            </div>
          </div>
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
              {/* Image placeholder - Interview illustration */}
              <div
                className={`relative h-48 mb-6 rounded-xl overflow-hidden ${
                  isDark
                    ? "bg-gradient-to-br from-green-900/30 to-emerald-900/40"
                    : "bg-gradient-to-br from-green-50 to-emerald-100"
                }`}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* Animated circles */}
                    <div
                      className={`absolute inset-0 rounded-full ${
                        isDark ? "bg-green-700/30" : "bg-green-200"
                      } transition-transform duration-700 ${
                        hoveredCard === "behavioral"
                          ? "scale-150 opacity-0"
                          : "scale-100 opacity-100"
                      }`}
                    />
                    <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg">
                      <svg
                        className="w-12 h-12 text-white"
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
                    </div>
                  </div>
                </div>
                {/* Decorative elements */}
                <div
                  className={`absolute top-4 right-4 w-8 h-8 rounded-full ${
                    isDark ? "bg-green-600/30" : "bg-green-200/50"
                  } animate-float`}
                  style={{ animationDelay: "0s" }}
                />
                <div
                  className={`absolute bottom-6 left-6 w-6 h-6 rounded-full ${
                    isDark ? "bg-emerald-600/30" : "bg-emerald-200/50"
                  } animate-float`}
                  style={{ animationDelay: "1s" }}
                />
                <div
                  className={`absolute top-1/2 left-8 w-4 h-4 rounded-full ${
                    isDark ? "bg-green-500/30" : "bg-green-300/50"
                  } animate-float`}
                  style={{ animationDelay: "2s" }}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="heading-apple-small text-gray-900">
                    Behavioral Interview
                  </h2>
                  <span className="pill-apple-green text-xs">STAR Method</span>
                </div>

                <p className="text-apple-body">
                  Practice answering common behavioral questions with AI that
                  listens and responds naturally. Perfect for building
                  confidence.
                </p>

                {/* Question selector */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? "border-gray-700" : "border-gray-100"
                  }`}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Number of questions
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        onClick={(e) => {
                          e.stopPropagation();
                          setNumQuestions(num);
                        }}
                        className={`w-11 h-11 rounded-xl font-semibold text-sm transition-apple ${
                          numQuestions === num
                            ? "bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-lg scale-105"
                            : isDark
                            ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() =>
                    navigate(`/interview/behavioral?count=${numQuestions}`)
                  }
                  className="w-full mt-4 btn-apple bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600"
                >
                  Start Practice
                  <svg
                    className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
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
              {/* Image placeholder - Code illustration */}
              <div
                className={`relative h-48 mb-6 rounded-xl overflow-hidden ${
                  isDark
                    ? "bg-gradient-to-br from-blue-900/30 to-indigo-900/40"
                    : "bg-gradient-to-br from-blue-50 to-indigo-100"
                }`}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* Animated circles */}
                    <div
                      className={`absolute inset-0 rounded-full ${
                        isDark ? "bg-blue-700/30" : "bg-blue-200"
                      } transition-transform duration-700 ${
                        hoveredCard === "technical"
                          ? "scale-150 opacity-0"
                          : "scale-100 opacity-100"
                      }`}
                    />
                    <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                      <svg
                        className="w-12 h-12 text-white"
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
                    </div>
                  </div>
                </div>
                {/* Code-like decorative elements */}
                <div className="absolute top-4 left-4 flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div
                  className={`absolute bottom-4 right-4 font-mono text-xs ${
                    isDark ? "text-blue-400/40" : "text-blue-400/60"
                  }`}
                >
                  {"<code />"}
                </div>
                <div
                  className={`absolute top-12 right-6 w-6 h-6 rounded ${
                    isDark ? "bg-blue-600/30" : "bg-blue-200/50"
                  } animate-float`}
                  style={{ animationDelay: "0.5s" }}
                />
                <div
                  className={`absolute bottom-8 left-8 w-4 h-4 rounded ${
                    isDark ? "bg-indigo-600/30" : "bg-indigo-200/50"
                  } animate-float`}
                  style={{ animationDelay: "1.5s" }}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="heading-apple-small text-gray-900">
                    Technical Interview
                  </h2>
                  <span className="pill-apple-blue text-xs">Coding</span>
                </div>

                <p className="text-apple-body">
                  Solve algorithmic challenges while explaining your thought
                  process. Get feedback on both your code and communication.
                </p>

                {/* Features list */}
                <div
                  className={`pt-4 border-t ${
                    isDark ? "border-gray-700" : "border-gray-100"
                  } space-y-2`}
                >
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg
                      className="w-4 h-4 text-blue-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>Multiple programming languages</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg
                      className="w-4 h-4 text-blue-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>Easy, Medium, Hard difficulty</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg
                      className="w-4 h-4 text-blue-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>Voice explanation analysis</span>
                  </div>
                </div>

                <button className="w-full mt-4 btn-apple bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700">
                  Start Coding
                  <svg
                    className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <div
            className="text-center mb-16 opacity-0 animate-fadeInUp"
            style={{ animationDelay: "0.7s", animationFillMode: "forwards" }}
          >
            <h2 className="heading-apple-large text-gray-900 mb-4">
              How it works
            </h2>
            <p className="text-apple-body text-lg">
              Three simple steps to interview mastery
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Choose Your Path",
                description:
                  "Select behavioral or technical interview, pick your difficulty and preferences.",
                icon: (
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                ),
                color: "blue",
              },
              {
                step: "02",
                title: "Practice Speaking",
                description:
                  "Answer questions naturally while AI transcribes and responds in real-time.",
                icon: (
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                  </svg>
                ),
                color: "green",
              },
              {
                step: "03",
                title: "Get Feedback",
                description:
                  "Receive detailed analysis on content, delivery, and areas for improvement.",
                icon: (
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                ),
                color: "purple",
              },
            ].map((item, index) => (
              <div
                key={item.step}
                className="text-center opacity-0 animate-fadeInUp"
                style={{
                  animationDelay: `${0.8 + index * 0.1}s`,
                  animationFillMode: "forwards",
                }}
              >
                <div
                  className={`w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center ${
                    item.color === "blue"
                      ? isDark
                        ? "bg-blue-900/40 text-blue-400"
                        : "bg-blue-100 text-blue-600"
                      : item.color === "green"
                      ? isDark
                        ? "bg-green-900/40 text-green-400"
                        : "bg-green-100 text-green-600"
                      : isDark
                      ? "bg-purple-900/40 text-purple-400"
                      : "bg-purple-100 text-purple-600"
                  }`}
                >
                  {item.icon}
                </div>
                <div className="text-sm font-semibold text-gray-400 mb-2">
                  {item.step}
                </div>
                <h3 className="heading-apple-small text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-apple-body">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`border-t ${
          isDark ? "border-gray-800" : "border-gray-200/50"
        } py-8 px-6`}
      >
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-apple-caption mb-2">
            Built for SB Hacks XII • Deepgram Challenge
          </p>
          <p className="text-xs text-gray-400">
            Powered by Deepgram Nova-3 STT • Aura TTS • OpenAI
          </p>
        </div>
      </footer>
    </div>
  );
}
