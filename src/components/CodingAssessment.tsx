import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Play, CheckCircle, Code, Terminal, ArrowRight, AlertCircle } from 'lucide-react';
import { CodingQuestion } from '../types';
import { ScoringService } from '../services/scoringService';
import { geminiService } from '../services/geminiService';
import { judge0Service } from '../services/judge0Service';
import { generateTemplate } from '../utils/codeTemplatesClean';

interface CodingAssessmentProps {
  questions?: CodingQuestion[];
  onComplete: (results: any[]) => void;
}

export const CodingAssessment: React.FC<CodingAssessmentProps> = ({ questions: propQuestions, onComplete }) => {
  const [questions, setQuestions] = useState<CodingQuestion[]>(propQuestions || []);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(!propQuestions);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [code, setCode] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [timeLeft, setTimeLeft] = useState(30 * 60); // 30 minutes per question
  const [testResults, setTestResults] = useState<any[]>([]);
  const [publicTestResults, setPublicTestResults] = useState<any[]>([]);
  const [hiddenTestResults, setHiddenTestResults] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [allSolutions, setAllSolutions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasRunPublic, setHasRunPublic] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showNextConfirm, setShowNextConfirm] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const languages = judge0Service.getAvailableLanguages();

  // Load questions if not provided
  useEffect(() => {
    if (!propQuestions) {
      loadCodingQuestions();
    }
  }, [propQuestions]);

  const loadCodingQuestions = async () => {
    try {
      setIsLoadingQuestions(true);
      setError(null);
      const generatedQuestions = await geminiService.generateCodingQuestions();
      const limitedQuestions = (generatedQuestions || []).slice(0, 2);
      const questionsWithIds = limitedQuestions.map((q: any, index: number) => ({
        ...q,
        id: `coding_${index}`
      }));
      setQuestions(questionsWithIds);
    } catch (error) {
      console.error('Error loading coding questions:', error);
      setError('Failed to load coding questions. Please try again.');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  useEffect(() => {
    if (questions.length === 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleNext();
          return 30 * 60; // Reset timer for next question
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestionIndex, questions.length]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getLanguageTemplate = (language: string) => {
    return generateTemplate(language, currentQuestion);
  };

  useEffect(() => {
    setCode(getLanguageTemplate(selectedLanguage));
  }, [selectedLanguage]);

  const runCode = async () => {
    if (!currentQuestion) {
      setError('No question available to test against.');
      return;
    }

    if (!code.trim()) {
      setError('Please write some code before running tests.');
      return;
    }

    setIsRunning(true);
    setError(null);
    
    try {
      // Run only first 3 (public) test cases when user clicks Run
      const publicCases = (currentQuestion.testCases || []).slice(0, 3);
      const results = await judge0Service.runTestCases(
        selectedLanguage,
        code,
        publicCases
      );

      setPublicTestResults(results);
      setHasRunPublic(true);
      setTestResults(results); // keep for legacy display

      // Provide feedback for public run
      const failedResults = results.filter(r => !r.passed);
      if (failedResults.length === results.length) {
        const commonErrors = failedResults.map(r => r.error).filter(Boolean);
        const uniqueErrors = [...new Set(commonErrors)];

        if (uniqueErrors.includes('Empty Solution')) {
          setError('Please provide a complete solution. Template code or empty functions won\'t pass the public tests.');
        } else if (uniqueErrors.includes('No Output')) {
          setError('Your code is not producing any output for the public tests. Make sure to print/return the expected result.');
        } else if (uniqueErrors.includes('Compilation Error')) {
          setError('Your code has compilation errors on the public tests. Please check the syntax and fix any issues.');
        } else if (uniqueErrors.includes('Runtime Error')) {
          setError('Your code encounters runtime errors on the public tests. Check for issues like array bounds, null pointers, etc.');
        }
      }

    } catch (err) {
      console.error('Error running code:', err);
      setError(`Execution failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setPublicTestResults([]);
    } finally {
      setIsRunning(false);
    }
  };

  const submitAll = async () => {
    if (!currentQuestion) return;
    setIsRunning(true);
    setError(null);

    try {
      // run hidden tests (remaining ones)
      const hiddenCases = (currentQuestion.testCases || []).slice(3);
      const hiddenResults = hiddenCases.length > 0 ? await judge0Service.runTestCases(
        selectedLanguage,
        code,
        hiddenCases
      ) : [];

      setHiddenTestResults(hiddenResults);
      setHasSubmitted(true);

      // merge public + hidden into testResults for display
      const merged = [...(publicTestResults || []), ...(hiddenResults || [])];
      setTestResults(merged);

      // Clear any previous error if some passed
      setError(null);
    } catch (err) {
      console.error('Error submitting hidden tests:', err);
      setError(`Submission failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleNext = () => {
    const currentSolution = {
      questionIndex: currentQuestionIndex,
      code,
      testResults,
      publicTestResults,
      hiddenTestResults,
      language: selectedLanguage,
      submitted: hasSubmitted
    };

    const updatedSolutions = [...allSolutions, currentSolution];
    setAllSolutions(updatedSolutions);

    if (currentQuestionIndex < questions.length - 1) {
      // Move to next question and reset all state
      setCurrentQuestionIndex(prev => prev + 1);
      setCode(getLanguageTemplate(selectedLanguage));
      setTestResults([]);
      setPublicTestResults([]);
      setHiddenTestResults([]);
      setHasRunPublic(false);
      setHasSubmitted(false);
      setShowNextConfirm(false);
      setTimeLeft(30 * 60);
      setError(null);
    } else {
      // All questions completed
      const scoredResults = ScoringService.scoreCoding(updatedSolutions);
      onComplete(scoredResults);
    }
  };

  // Loading state
  if (isLoadingQuestions) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-yellow-400 mb-2">Generating Coding Problems</h2>
          <p className="text-yellow-200">Please wait while we create your coding assessment...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-400 mb-2">Error Loading Questions</h2>
          <p className="text-red-200 mb-4">{error}</p>
          <button
            onClick={loadCodingQuestions}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-2 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-yellow-400">No coding questions available</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-sm border border-yellow-500/30 rounded-2xl p-6 mb-6"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-yellow-400">Coding Assessment</h1>
              <p className="text-yellow-200">Problem {currentQuestionIndex + 1} of {questions.length}</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-yellow-300">
                <Clock className="w-5 h-5" />
                <span className="font-mono text-xl">{formatTime(timeLeft)}</span>
              </div>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-gray-700 text-yellow-200 border border-yellow-500/30 rounded-lg px-4 py-2 focus:border-yellow-500 focus:outline-none"
              >
                {languages.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.name} ({lang.version})</option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Problem Statement */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm border border-yellow-500/30 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Code className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-semibold text-yellow-400">{currentQuestion?.title}</h2>
              <span className={`px-3 py-1 rounded-lg font-semibold text-sm ${
                currentQuestion?.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                currentQuestion?.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {currentQuestion?.difficulty?.toUpperCase()}
              </span>
            </div>

            <div className="space-y-6">
              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold text-yellow-300 mb-3">Problem Description</h3>
                <p className="text-yellow-200 leading-relaxed">{currentQuestion?.description}</p>
              </div>

              {/* Input/Output Format */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-md font-semibold text-yellow-300 mb-2">Input Format</h4>
                  <div className="bg-gray-900/50 rounded-lg p-3">
                    <pre className="text-yellow-100 text-sm whitespace-pre-wrap">{currentQuestion?.inputFormat}</pre>
                  </div>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-yellow-300 mb-2">Output Format</h4>
                  <div className="bg-gray-900/50 rounded-lg p-3">
                    <pre className="text-yellow-100 text-sm whitespace-pre-wrap">{currentQuestion?.outputFormat}</pre>
                  </div>
                </div>
              </div>

              {/* Constraints */}
              <div>
                <h4 className="text-md font-semibold text-yellow-300 mb-2">Constraints</h4>
                <div className="bg-gray-900/50 rounded-lg p-3">
                  <pre className="text-yellow-100 text-sm whitespace-pre-wrap">{currentQuestion?.constraints}</pre>
                </div>
              </div>

              {/* Examples */}
              <div>
                <h4 className="text-md font-semibold text-yellow-300 mb-2">Examples</h4>
                <div className="space-y-4">
                  {currentQuestion?.examples?.map((example, index) => (
                    <div key={index} className="bg-gray-900/50 rounded-lg p-4">
                      <div className="mb-3">
                        <span className="text-yellow-400 font-semibold text-sm block mb-2">
                          Example {index + 1}:
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <span className="text-yellow-400 font-semibold text-sm">Input:</span>
                          <pre className="text-yellow-100 text-sm mt-1 bg-gray-800 p-2 rounded border-l-2 border-yellow-500 overflow-x-auto">{example.input}</pre>
                        </div>
                        
                        <div>
                          <span className="text-yellow-400 font-semibold text-sm">Output:</span>
                          <pre className="text-yellow-100 text-sm mt-1 bg-gray-800 p-2 rounded border-l-2 border-green-500 overflow-x-auto">{example.output}</pre>
                        </div>
                        
                        <div>
                          <span className="text-yellow-400 font-semibold text-sm">Explanation:</span>
                          <p className="text-yellow-200 text-sm mt-1 leading-relaxed">{example.explanation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Code Editor */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Code Editor */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-yellow-500/30 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-yellow-300">Code Editor</h3>
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={runCode}
                    disabled={isRunning}
                    className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200 ${
                      isRunning
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Running...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Run Public Tests
                      </>
                    )}
                  </motion.button>
                  {/* Submit button appears after running public tests */}
                  {hasRunPublic && !hasSubmitted && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={submitAll}
                      disabled={isRunning}
                      className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200 ${
                        isRunning
                          ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      Submit (Run Hidden Tests)
                    </motion.button>
                  )}
                </div>
              </div>
              
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onPaste={(e) => {
                  e.preventDefault();
                  setError('Copy/Paste is disabled for this assessment. Please type your code manually.');
                }}
                onCopy={(e) => {
                  e.preventDefault();
                }}
                onCut={(e) => {
                  e.preventDefault();
                }}
                className="w-full h-96 bg-gray-900 text-yellow-100 font-mono text-sm rounded-lg p-4 border border-yellow-500/30 focus:border-yellow-500 focus:outline-none resize-none"
                placeholder="Write your solution here... (Copy/Paste is disabled)"
              />
            </div>

            {/* Error Display */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 backdrop-blur-sm border border-red-500/30 rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-red-400 font-semibold">Error</span>
                </div>
                <p className="text-red-200 mt-2">{error}</p>
              </motion.div>
            )}

            {/* Test Results */}
            {(publicTestResults.length > 0 || hiddenTestResults.length > 0 || testResults.length > 0) && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800/50 backdrop-blur-sm border border-yellow-500/30 rounded-2xl p-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <Terminal className="w-5 h-5 text-yellow-400" />
                  <h3 className="text-lg font-semibold text-yellow-300">Test Results</h3>
                  <span className="ml-auto text-sm text-yellow-200">
                    {publicTestResults.length > 0 && `Public: ${publicTestResults.length}/3`}
                    {hasSubmitted && hiddenTestResults.length > 0 && ` | Hidden: ${hiddenTestResults.length}/7`}
                    {hasSubmitted && ` | Total: ${publicTestResults.length + hiddenTestResults.length}/10`}
                  </span>
                </div>

                {/* Public Tests Section */}
                {publicTestResults.length > 0 && (
                  <div className="mb-6 pb-6 border-b border-yellow-500/20">
                    <h4 className="text-md font-semibold text-green-400 mb-3 flex items-center gap-2">
                      <span className="px-2 py-1 bg-green-500/20 rounded text-sm">PUBLIC TESTS (3)</span>
                    </h4>
                    <div className="space-y-3">
                      {publicTestResults.map((result, index) => (
                        <div
                          key={`pub-${index}`}
                          className={`p-3 rounded-lg border ${
                            result.passed
                              ? 'bg-green-500/10 border-green-500/30'
                              : 'bg-red-500/10 border-red-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-yellow-200 font-semibold">Test Case {index + 1}</span>
                            <div className="flex items-center gap-2">
                              {result.passed ? (
                                <CheckCircle className="w-4 h-4 text-green-400" />
                              ) : (
                                <div className="w-4 h-4 rounded-full bg-red-500" />
                              )}
                              <span className={result.passed ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>
                                {result.passed ? 'PASSED' : result.error || 'FAILED'}
                              </span>
                              <span className="text-yellow-300 text-sm">({result.executionTime}ms)</span>
                            </div>
                          </div>

                          {!result.passed && (
                            <div className="mt-2 space-y-2 text-sm">
                              <div>
                                <span className="text-yellow-400 font-semibold">Input:</span>
                                <pre className="text-yellow-200 bg-gray-800 p-2 rounded mt-1 overflow-x-auto text-xs">{result.input || '(no input)'}</pre>
                              </div>
                              <div>
                                <span className="text-green-400 font-semibold">Expected:</span>
                                <pre className="text-green-200 bg-gray-800 p-2 rounded mt-1 overflow-x-auto text-xs">{result.expectedOutput}</pre>
                              </div>
                              <div>
                                <span className="text-red-400 font-semibold">Got:</span>
                                <pre className="text-red-200 bg-gray-800 p-2 rounded mt-1 overflow-x-auto text-xs">{result.actualOutput || '(no output)'}</pre>
                              </div>
                              {result.error && (
                                <div className="mt-2 p-2 bg-red-900/20 rounded border border-red-500/30">
                                  <span className="text-red-400 font-semibold text-xs">Error: </span>
                                  <span className="text-red-300 text-xs">{result.error}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hidden Tests Section */}
                {hasSubmitted && hiddenTestResults.length > 0 && (
                  <div className="mb-6 pb-6 border-b border-yellow-500/20">
                    <h4 className="text-md font-semibold text-blue-400 mb-3 flex items-center gap-2">
                      <span className="px-2 py-1 bg-blue-500/20 rounded text-sm">HIDDEN TESTS (7)</span>
                    </h4>
                    <div className="space-y-3">
                      {hiddenTestResults.map((result, idx) => (
                        <div
                          key={`hid-${idx}`}
                          className={`p-3 rounded-lg border ${
                            result.passed
                              ? 'bg-green-500/10 border-green-500/30'
                              : 'bg-red-500/10 border-red-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-yellow-200 font-semibold">Test Case {3 + idx + 1}</span>
                            <div className="flex items-center gap-2">
                              {result.passed ? (
                                <CheckCircle className="w-4 h-4 text-green-400" />
                              ) : (
                                <div className="w-4 h-4 rounded-full bg-red-500" />
                              )}
                              <span className={result.passed ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>
                                {result.passed ? 'PASSED' : result.error || 'FAILED'}
                              </span>
                              <span className="text-yellow-300 text-sm">({result.executionTime}ms)</span>
                            </div>
                          </div>
                          {!result.passed && (
                            <div className="mt-2 space-y-2 text-sm">
                              <div>
                                <span className="text-yellow-400 font-semibold">Input:</span>
                                <pre className="text-yellow-200 bg-gray-800 p-2 rounded mt-1 overflow-x-auto text-xs">{result.input || '(no input)'}</pre>
                              </div>
                              <div>
                                <span className="text-green-400 font-semibold">Expected:</span>
                                <pre className="text-green-200 bg-gray-800 p-2 rounded mt-1 overflow-x-auto text-xs">{result.expectedOutput}</pre>
                              </div>
                              <div>
                                <span className="text-red-400 font-semibold">Got:</span>
                                <pre className="text-red-200 bg-gray-800 p-2 rounded mt-1 overflow-x-auto text-xs">{result.actualOutput || '(no output)'}</pre>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Summary Statistics */}
                <div className="bg-gray-900/50 rounded-lg p-4 border border-yellow-500/20">
                  <h5 className="text-sm font-semibold text-yellow-300 mb-3">Summary</h5>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400">{(testResults||[]).filter(r => r.passed).length}</div>
                      <div className="text-xs text-yellow-200 mt-1">Passed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-400">{(testResults||[]).filter(r => !r.passed).length}</div>
                      <div className="text-xs text-yellow-200 mt-1">Failed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-400">{(testResults||[]).length}/10</div>
                      <div className="text-xs text-yellow-200 mt-1">Total</div>
                    </div>
                  </div>

                  {(testResults || []).length > 0 && (
                    <div className="mt-4 pt-4 border-t border-yellow-500/20">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-yellow-200">Success Rate</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-800 rounded-full h-2 overflow-hidden">
                            <div 
                              className="bg-gradient-to-r from-green-500 to-green-400 h-full"
                              style={{ width: `${Math.round(((testResults||[]).filter(r => r.passed).length / (testResults||[]).length) * 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-green-400">{Math.round(((testResults||[]).filter(r => r.passed).length / (testResults||[]).length) * 100)}%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Navigation */}
            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold px-8 py-3 rounded-xl flex items-center gap-3 hover:from-yellow-400 hover:to-yellow-500 transition-all duration-200"
              >
                {currentQuestionIndex === questions.length - 1 ? 'Complete Assessment' : 'Next Problem'}
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};