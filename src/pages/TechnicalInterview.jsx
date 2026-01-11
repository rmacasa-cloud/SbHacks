import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DeepgramSTT, deepgramTTS } from '../utils/deepgram';
import { evaluateTechnicalResponse } from '../utils/openai';
import { TECHNICAL_TOPICS } from '../data/questions';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const LANGUAGES = ['Python', 'JavaScript', 'Java', 'C++', 'C', 'Go', 'Ruby'];

const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', color: 'green', gradient: 'from-green-400 to-emerald-500' },
  medium: { label: 'Medium', color: 'orange', gradient: 'from-orange-400 to-amber-500' },
  hard: { label: 'Hard', color: 'red', gradient: 'from-red-400 to-rose-500' }
};

export default function TechnicalInterview() {
  const { darkMode } = useTheme();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [searchParams] = useSearchParams();
  
  const [setupComplete, setSetupComplete] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [topic, setTopic] = useState('Arrays & Strings');
  const [language, setLanguage] = useState('Python');
  
  const [question, setQuestion] = useState(null);
  const [code, setCode] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [status, setStatus] = useState('Configure your interview');
  const [submitted, setSubmitted] = useState(false);
  
  const deepgramRef = useRef(null);
  const currentAudioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (deepgramRef.current) deepgramRef.current.disconnect();
      if (currentAudioRef.current) currentAudioRef.current.pause();
    };
  }, []);

  const startInterview = async () => {
    const questions = TECHNICAL_TOPICS[topic][difficulty];
    if (!questions || questions.length === 0) {
      setStatus('No questions available for this combination. Try another.');
      return;
    }
    
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    setQuestion(randomQuestion);
    setSetupComplete(true);
    
    const signature = randomQuestion.signatures[language];
    setCode(signature + '\n    // Your code here\n}');
    
    setAiSpeaking(true);
    setStatus('AI is reading the question...');
    
    try {
      const text = `Here's your ${difficulty} level ${topic} question: ${randomQuestion.title}. ${randomQuestion.description}. Take a moment to read the examples, then start coding.`;
      const audio = await deepgramTTS(text, import.meta.env.VITE_DEEPGRAM_API_KEY);
      currentAudioRef.current = audio;
      
      audio.onended = () => {
        setAiSpeaking(false);
        setStatus('Write your code, then explain your approach');
      };
    } catch (error) {
      setAiSpeaking(false);
      setStatus('Write your code, then explain your approach');
    }
  };

  const startListening = async () => {
    try {
      setStatus('Connecting...');
      setTranscript('');
      setInterimTranscript('');
      
      deepgramRef.current = new DeepgramSTT(
        import.meta.env.VITE_DEEPGRAM_API_KEY,
        (text, isFinal) => {
          if (isFinal) {
            setTranscript(prev => prev + ' ' + text);
            setInterimTranscript('');
          } else {
            setInterimTranscript(text);
          }
        },
        (error) => {
          console.error('Deepgram error:', error);
          setStatus('Microphone error');
          setIsListening(false);
        }
      );
      
      await deepgramRef.current.connect();
      setIsListening(true);
      setStatus('Listening... Explain your solution');
    } catch (error) {
      setStatus('Failed to start microphone');
    }
  };

  const stopListening = () => {
    if (deepgramRef.current) {
      deepgramRef.current.disconnect();
      deepgramRef.current = null;
    }
    setIsListening(false);
    setStatus('Ready to submit your solution');
  };

  const submitSolution = async () => {
    if (code.trim().length < 10) {
      setStatus('Please write some code first');
      return;
    }
    
    if (transcript.trim().length < 20) {
      setStatus('Please explain your approach using the microphone');
      return;
    }
    
    setSubmitted(true);
    setStatus('Evaluating your solution...');
    
    try {
      const evaluation = await evaluateTechnicalResponse(
        `${question.title}: ${question.description}`,
        code,
        transcript,
        language
      );
      
      navigate('/results', {
        state: {
          evaluations: [{
            question: question.title,
            fullQuestion: question.description,
            code: code,
            explanation: transcript,
            language: language,
            evaluation: evaluation
          }],
          type: 'technical'
        }
      });
    } catch (error) {
      console.error('Error evaluating:', error);
      setStatus('Error evaluating. Please try again.');
      setSubmitted(false);
    }
  };

  if (!setupComplete) {
    return (
      <div className="min-h-screen bg-apple-gradient">
        {/* Decorative blobs */}
        <div className="blob blob-blue w-80 h-80 top-10 right-10 fixed opacity-20" />
        <div className="blob blob-purple w-64 h-64 bottom-20 left-20 fixed opacity-15" />

        {/* Navigation */}
        <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-gray-200/50">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium">Back</span>
            </button>
            
            <div className="flex items-center gap-3">
              <span className="pill-apple-blue text-xs font-semibold">Technical Interview</span>
              <ThemeToggle />
            </div>
          </div>
        </nav>

        {/* Setup Content */}
        <main className="pt-28 pb-12 px-6">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12 opacity-0 animate-fadeInUp" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
              <h1 className="heading-apple-large text-gray-900 mb-4">Configure Your Interview</h1>
              <p className="text-apple-body text-lg">Choose your preferences to get started</p>
            </div>

            <div className="card-apple p-8 opacity-0 animate-fadeInUp" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
              {/* Difficulty Selector */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-900 mb-4">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(DIFFICULTY_CONFIG).map(([key, config]) => (
                    <button
                      key={key}
                      onClick={() => setDifficulty(key)}
                      className={`relative py-4 px-6 rounded-xl font-semibold capitalize transition-all ${
                        difficulty === key
                          ? `bg-gradient-to-br ${config.gradient} text-white shadow-lg scale-105`
                          : isDark 
                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {config.label}
                      {difficulty === key && (
                        <div className={`absolute -top-1 -right-1 w-5 h-5 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-full flex items-center justify-center shadow-md`}>
                          <svg className={`w-3 h-3 ${isDark ? 'text-white' : 'text-gray-900'}`} fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic Selector */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-900 mb-4">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="select-apple"
                >
                  {Object.keys(TECHNICAL_TOPICS).map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Language Selector */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-900 mb-4">
                  Programming Language
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className={`py-3 px-4 rounded-xl font-medium text-sm transition-all ${
                        language === lang
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg'
                          : isDark 
                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Button */}
              <button
                onClick={startInterview}
                className="w-full btn-apple bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 text-lg py-4"
              >
                Start Interview
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-apple-gradient">
      {/* Decorative blobs */}
      <div className="blob blob-blue w-72 h-72 top-20 right-10 fixed opacity-15" />
      <div className="blob blob-purple w-56 h-56 bottom-10 left-20 fixed opacity-10" />

      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-gray-200/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button 
            onClick={() => navigate('/')}
            disabled={submitted}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Exit</span>
          </button>
          
          <div className="flex items-center gap-3">
            <span className={`pill-apple-${DIFFICULTY_CONFIG[difficulty].color === 'orange' ? 'orange' : DIFFICULTY_CONFIG[difficulty].color} text-xs font-semibold`}>
              {DIFFICULTY_CONFIG[difficulty].label}
            </span>
            <span className="pill-apple text-xs">{topic}</span>
            <span className="pill-apple-blue text-xs font-semibold">{language}</span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column - Question */}
            <div className="space-y-6">
              {/* Question Card */}
              <div className="card-apple p-6 opacity-0 animate-fadeInUp" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
                <div className="flex items-start justify-between mb-4">
                  <h2 className="heading-apple-small text-gray-900">{question.title}</h2>
                </div>
                
                <p className="text-apple-body mb-6 leading-relaxed">
                  {question.description}
                </p>
                
                {/* Examples */}
                <div className="space-y-3 mb-6">
                  <p className="text-sm font-semibold text-gray-700">Examples</p>
                  {question.examples.map((ex, i) => (
                    <div key={i} className={`${isDark ? 'bg-gray-800' : 'bg-gray-50'} rounded-xl p-4 font-mono text-sm`}>
                      <p className="text-gray-600"><span className="text-gray-400">Input:</span> {ex.input}</p>
                      <p className="text-gray-900"><span className="text-gray-400">Output:</span> {ex.output}</p>
                      {ex.explanation && <p className="text-gray-500 mt-1 text-xs">{ex.explanation}</p>}
                    </div>
                  ))}
                </div>
                
                {/* Constraints */}
                <div className={`${isDark ? 'bg-amber-900/20 border-amber-800/30' : 'bg-amber-50 border-amber-100'} rounded-xl p-4 border`}>
                  <p className={`text-sm font-semibold ${isDark ? 'text-amber-300' : 'text-amber-800'} mb-2`}>Constraints</p>
                  <ul className="space-y-1">
                    {question.constraints.map((constraint, i) => (
                      <li key={i} className={`text-sm ${isDark ? 'text-amber-400' : 'text-amber-700'} flex items-center gap-2`}>
                        <span className={`w-1 h-1 ${isDark ? 'bg-amber-500' : 'bg-amber-400'} rounded-full`} />
                        {constraint}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Voice Explanation Section */}
              <div className="card-apple p-6 opacity-0 animate-fadeInUp" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Explain Your Approach</h3>
                    <p className="text-apple-caption">Discuss your solution and time/space complexity</p>
                  </div>
                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={aiSpeaking || submitted}
                    className={`relative px-5 py-2.5 rounded-full font-medium text-sm transition-all ${
                      aiSpeaking || submitted 
                        ? isDark ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : isListening 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-lg' 
                          : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-lg'
                    }`}
                  >
                    {isListening && (
                      <span className="absolute -left-1 -top-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    )}
                    {isListening ? 'Stop Recording' : 'Start Recording'}
                  </button>
                </div>

                {(transcript || interimTranscript) ? (
                  <div className={`${isDark ? 'bg-gray-800' : 'bg-gray-50'} rounded-xl p-4 min-h-[100px]`}>
                    <p className="text-gray-900 leading-relaxed">
                      {transcript}
                      {interimTranscript && (
                        <span className="text-gray-400 italic"> {interimTranscript}</span>
                      )}
                    </p>
                  </div>
                ) : (
                  <div className={`${isDark ? 'bg-gray-800' : 'bg-gray-50'} rounded-xl p-6 text-center`}>
                    <svg className={`w-10 h-10 mx-auto ${isDark ? 'text-gray-600' : 'text-gray-300'} mb-2`} fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                    </svg>
                    <p className="text-apple-caption">Click "Start Recording" to explain your approach</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Code Editor */}
            <div className="space-y-6">
              {/* Code Editor */}
              <div className="card-apple overflow-hidden opacity-0 animate-fadeInUp" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                <div className="bg-gray-900 px-4 py-3 flex items-center justify-between border-b border-gray-800">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <span className="text-gray-400 text-sm ml-2">{language.toLowerCase()}</span>
                  </div>
                  <span className="text-xs text-gray-500 font-mono">solution.{language === 'Python' ? 'py' : language === 'JavaScript' ? 'js' : language === 'Java' ? 'java' : language === 'C++' ? 'cpp' : language === 'C' ? 'c' : language === 'Go' ? 'go' : 'rb'}</span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const start = e.target.selectionStart;
                      const end = e.target.selectionEnd;
                      const newValue = code.substring(0, start) + '    ' + code.substring(end);
                      setCode(newValue);
                      // Set cursor position after the tab
                      setTimeout(() => {
                        e.target.selectionStart = e.target.selectionEnd = start + 4;
                      }, 0);
                    }
                  }}
                  placeholder={`Write your ${language} solution here...`}
                  className="w-full h-80 p-4 bg-gray-900 text-gray-100 font-mono text-sm focus:outline-none resize-none"
                  disabled={submitted}
                  spellCheck={false}
                />
              </div>

              {/* Status & Submit */}
              <div className="space-y-4">
                {/* Status */}
                <div className="text-center">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                    aiSpeaking 
                      ? isDark ? 'bg-purple-900/40 text-purple-300' : 'bg-purple-100 text-purple-700'
                      : isListening 
                        ? isDark ? 'bg-green-900/40 text-green-300' : 'bg-green-100 text-green-700'
                        : submitted
                          ? isDark ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-700'
                          : isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {submitted && (
                      <div className={`w-4 h-4 border-2 ${isDark ? 'border-blue-400' : 'border-blue-500'} border-t-transparent rounded-full animate-spin`} />
                    )}
                    {status}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  onClick={submitSolution}
                  disabled={submitted || aiSpeaking}
                  className={`w-full btn-apple text-lg py-4 ${
                    submitted || aiSpeaking
                      ? isDark ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 shadow-lg'
                  }`}
                >
                  {submitted ? 'Evaluating...' : 'Submit Solution'}
                </button>

                {/* Tips */}
                <div className={`${isDark ? 'bg-blue-900/20 border-blue-800/30' : 'bg-blue-50 border-blue-100'} rounded-xl p-4 border`}>
                  <p className={`text-sm ${isDark ? 'text-blue-300' : 'text-blue-800'}`}>
                    <span className="font-semibold">💡 Tip:</span> Explain your approach, discuss time/space complexity, and walk through your solution step by step.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}