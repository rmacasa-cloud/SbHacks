import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DeepgramSTT, deepgramTTS } from '../utils/deepgram';
import { evaluateBehavioralResponse } from '../utils/openai';
import { BEHAVIORAL_QUESTIONS } from '../data/questions';
import { generateResumeQuestions } from '../utils/resume';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

export default function BehavioralInterview() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [searchParams] = useSearchParams();
  const numQuestions = parseInt(searchParams.get('count')) || 3;
  const isResumeMode = searchParams.get('mode') === 'resume';
  
  const [questions, setQuestions] = useState([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [status, setStatus] = useState('Preparing your interview...');
  const [conversationHistory, setConversationHistory] = useState([]);
  
  const deepgramRef = useRef(null);
  const currentAudioRef = useRef(null);
  const hasStartedRef = useRef(false);

  // Load questions on mount
  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    
    loadQuestions();
    
    return () => {
      if (deepgramRef.current) deepgramRef.current.disconnect();
      if (currentAudioRef.current) currentAudioRef.current.pause();
    };
  }, []);

  const loadQuestions = async () => {
    try {
      let selected;
      
      if (isResumeMode) {
        const resumeText = sessionStorage.getItem('resumeText');
        if (resumeText) {
          setStatus('Generating personalized questions...');
          selected = await generateResumeQuestions(resumeText, numQuestions);
        } else {
          // Fallback if no resume text
          selected = getRandomQuestions();
        }
      } else {
        selected = getRandomQuestions();
      }
      
      setQuestions(selected);
      setIsLoadingQuestions(false);
      
      // Start the interview
      setTimeout(() => {
        speakQuestion(selected[0], 0);
      }, 500);
      
    } catch (error) {
      console.error('Error loading questions:', error);
      // Fallback to standard questions
      const fallback = getRandomQuestions();
      setQuestions(fallback);
      setIsLoadingQuestions(false);
      setTimeout(() => speakQuestion(fallback[0], 0), 500);
    }
  };

  const getRandomQuestions = () => {
    const shuffled = [...BEHAVIORAL_QUESTIONS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, numQuestions);
  };

  const speakQuestion = async (question, index) => {
    try {
      setAiSpeaking(true);
      setStatus('AI is speaking...');
      
      const text = `Question ${index + 1}: ${question}`;
      const audio = await deepgramTTS(text, import.meta.env.VITE_DEEPGRAM_API_KEY);
      currentAudioRef.current = audio;
      
      audio.onended = () => {
        setAiSpeaking(false);
        setStatus('Your turn. Click the microphone when ready.');
      };
    } catch (error) {
      console.error('TTS error:', error);
      setAiSpeaking(false);
      setStatus('Your turn. Click the microphone when ready.');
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
          setStatus('Microphone error. Please try again.');
          setIsListening(false);
        }
      );
      
      await deepgramRef.current.connect();
      setIsListening(true);
      setStatus('Listening... Click again when finished.');
    } catch (error) {
      setStatus('Failed to access microphone.');
    }
  };

  const stopListening = () => {
    if (deepgramRef.current) {
      deepgramRef.current.disconnect();
      deepgramRef.current = null;
    }
    setIsListening(false);
    
    const finalTranscript = transcript.trim();
    if (finalTranscript.length < 20) {
      setStatus('Response too short. Please try again.');
      setTranscript('');
      return;
    }
    
    setStatus('Processing your response...');
    handleResponse(finalTranscript);
  };

  const handleResponse = async (response) => {
    try {
      const newHistory = [...conversationHistory, {
        question: questions[currentQuestionIndex],
        response: response
      }];
      setConversationHistory(newHistory);
      
      if (currentQuestionIndex < questions.length - 1) {
        await speakText("Great answer. Let's continue with the next question.");
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setTranscript('');
        setTimeout(() => {
          speakQuestion(questions[currentQuestionIndex + 1], currentQuestionIndex + 1);
        }, 2000);
      } else {
        await speakText("Excellent work! Let me analyze your responses.");
        setTimeout(() => {
          generateAllFeedback(newHistory);
        }, 2000);
      }
    } catch (error) {
      console.error('Error processing response:', error);
      setStatus('Error processing. Please try again.');
    }
  };

  const speakText = async (text) => {
    try {
      setAiSpeaking(true);
      setStatus('AI is responding...');
      const audio = await deepgramTTS(text, import.meta.env.VITE_DEEPGRAM_API_KEY);
      currentAudioRef.current = audio;
      
      return new Promise(resolve => {
        audio.onended = () => {
          setAiSpeaking(false);
          setStatus('Your turn. Click the microphone when ready.');
          resolve();
        };
      });
    } catch (error) {
      setAiSpeaking(false);
      setStatus('Your turn to speak.');
    }
  };

  const generateAllFeedback = async (history) => {
    setStatus('Generating your feedback...');
    
    try {
      const evaluations = [];
      
      for (const item of history) {
        const evaluation = await evaluateBehavioralResponse(item.question, item.response);
        evaluations.push({
          question: item.question,
          response: item.response,
          evaluation
        });
      }
      
      navigate('/results', { 
        state: { 
          evaluations,
          type: 'behavioral',
          isPersonalized: isResumeMode
        } 
      });
    } catch (error) {
      console.error('Error generating feedback:', error);
      setStatus('Error generating feedback. Please try again.');
    }
  };

  // Loading state while generating questions
  if (isLoadingQuestions) {
    return (
      <div className="min-h-screen bg-apple-gradient flex items-center justify-center">
        <div className="text-center">
          <div className={`w-16 h-16 mx-auto mb-6 border-4 ${isDark ? 'border-gray-700 border-t-green-400' : 'border-gray-200 border-t-green-500'} rounded-full animate-spin`} />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {isResumeMode ? 'Generating Personalized Questions' : 'Preparing Interview'}
          </h2>
          <p className="text-apple-body text-gray-600">{status}</p>
          {isResumeMode && (
            <p className="text-sm text-gray-500 mt-4">Analyzing your resume...</p>
          )}
        </div>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-apple-gradient">
      <div className="blob blob-green w-72 h-72 top-20 right-20 fixed opacity-20" />
      <div className="blob blob-blue w-64 h-64 bottom-20 left-10 fixed opacity-15" />

      {/* Navigation */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 border-b border-gray-200/50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Exit</span>
          </button>
          
          <div className="flex items-center gap-3">
            <span className={`pill-apple-green text-xs font-semibold ${isResumeMode ? 'flex items-center gap-1' : ''}`}>
              {isResumeMode && (
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" clipRule="evenodd" />
                </svg>
              )}
              {isResumeMode ? 'Personalized' : 'Behavioral'}
            </span>
            <span className="text-sm font-medium text-gray-900">{currentQuestionIndex + 1} of {questions.length}</span>
            <ThemeToggle />
          </div>
        </div>
        <div className="progress-apple">
          <div className="progress-apple-fill" style={{ width: `${progress}%` }} />
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-12 px-6">
        <div className="max-w-3xl mx-auto">
          {/* Resume Mode Banner */}
          {isResumeMode && (
            <div className={`mb-6 p-4 rounded-2xl ${isDark ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-100'} border`}>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${isDark ? 'bg-green-800' : 'bg-green-100'} flex items-center justify-center`}>
                  <svg className={`w-4 h-4 ${isDark ? 'text-green-400' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className={`text-sm font-medium ${isDark ? 'text-green-400' : 'text-green-800'}`}>
                  Questions personalized from your resume
                </p>
              </div>
            </div>
          )}

          {/* Question Card */}
          <div className="card-apple p-8 mb-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-400 mb-1 block">Question {currentQuestionIndex + 1}</span>
                <p className="text-xl font-medium text-gray-900 leading-relaxed">{questions[currentQuestionIndex]}</p>
              </div>
            </div>

            <div className={`${isDark ? 'bg-gray-800' : 'bg-gray-50'} rounded-xl p-4 border ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <p className="text-sm font-medium text-gray-700 mb-2">💡 Use the STAR Method</p>
              <div className="flex flex-wrap gap-2">
                <span className="pill-apple text-xs">Situation</span>
                <span className="pill-apple text-xs">Task</span>
                <span className="pill-apple text-xs">Action</span>
                <span className="pill-apple text-xs">Result</span>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="text-center mb-8">
            <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full ${
              aiSpeaking ? (isDark ? 'bg-purple-900/40 text-purple-300' : 'bg-purple-100 text-purple-700')
                : isListening ? (isDark ? 'bg-green-900/40 text-green-300' : 'bg-green-100 text-green-700')
                : (isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700')
            }`}>
              {aiSpeaking && (
                <div className="flex gap-1">
                  <span className={`w-2 h-2 ${isDark ? 'bg-purple-400' : 'bg-purple-500'} rounded-full animate-bounce`} />
                  <span className={`w-2 h-2 ${isDark ? 'bg-purple-400' : 'bg-purple-500'} rounded-full animate-bounce`} style={{ animationDelay: '150ms' }} />
                  <span className={`w-2 h-2 ${isDark ? 'bg-purple-400' : 'bg-purple-500'} rounded-full animate-bounce`} style={{ animationDelay: '300ms' }} />
                </div>
              )}
              {isListening && <div className={`w-3 h-3 ${isDark ? 'bg-green-400' : 'bg-green-500'} rounded-full animate-pulse`} />}
              <span className="font-medium text-sm">{status}</span>
            </div>
          </div>

          {/* Microphone Button */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              {isListening && (
                <>
                  <div className="pulse-ring" />
                  <div className="pulse-ring" style={{ animationDelay: '0.5s' }} />
                </>
              )}
              
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={aiSpeaking}
                className={`relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300 ${
                  aiSpeaking ? 'bg-gradient-to-br from-purple-400 to-purple-500 cursor-not-allowed opacity-70'
                    : isListening ? 'bg-gradient-to-br from-green-400 to-emerald-500 scale-110 shadow-2xl shadow-green-500/30'
                    : 'bg-gradient-to-br from-blue-500 to-indigo-600 hover:scale-105 shadow-xl shadow-blue-500/20'
                }`}
              >
                {isListening ? (
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                ) : (
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Transcript */}
          {(transcript || interimTranscript) && (
            <div className="card-apple p-6">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2 h-2 ${isDark ? 'bg-green-400' : 'bg-green-500'} rounded-full animate-pulse`} />
                <span className="text-sm font-medium text-gray-600">Your response</span>
              </div>
              <p className="text-gray-900 leading-relaxed">
                {transcript}
                {interimTranscript && <span className="text-gray-400 italic"> {interimTranscript}</span>}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}