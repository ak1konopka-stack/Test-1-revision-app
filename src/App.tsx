import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  RefreshCw, 
  Copy, 
  Check, 
  Mail, 
  GraduationCap, 
  MessageSquare, 
  AlertCircle,
  ChevronRight,
  History,
  X
} from 'lucide-react';
import { generateSubjectLines, SubjectLineResponse } from './services/geminiService';

export default function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<SubjectLineResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [history, setHistory] = useState<{ input: string; response: SubjectLineResponse }[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleGenerate = async (overrideInput?: string) => {
    const textToUse = overrideInput || input;
    if (!textToUse.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const result = await generateSubjectLines(textToUse);
      setResponse(result);
      if (result.type === 'suggestions') {
        setHistory(prev => [{ input: textToUse, response: result }, ...prev].slice(0, 10));
      }
    } catch (err) {
      console.error(err);
      setError('Failed to generate subject lines. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleRefine = (question: string) => {
    setInput(question);
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-zinc-900 rounded-2xl shadow-lg">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
            Academic Subject Line Assistant
          </h1>
          <p className="text-zinc-500 max-w-md mx-auto">
            Professional, clear, and context-appropriate subject lines for your academic emails.
          </p>
        </div>

        {/* Main Input Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <label htmlFor="email-input" className="text-sm font-medium text-zinc-700 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Email Body or Description
            </label>
            <textarea
              id="email-input"
              ref={inputRef}
              rows={5}
              className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all outline-none resize-none text-zinc-800 placeholder:text-zinc-400"
              placeholder="Paste your email draft or describe what you're writing about (e.g., 'Asking Professor Smith for an extension on the midterm project')..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => handleGenerate()}
              disabled={loading || !input.trim()}
              className="flex-1 bg-zinc-900 text-white py-4 px-6 rounded-2xl font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
              {loading ? 'Generating...' : 'Generate Subject Lines'}
            </button>
            
            {history.length > 0 && (
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="p-4 bg-zinc-100 text-zinc-600 rounded-2xl hover:bg-zinc-200 transition-all flex items-center justify-center"
                title="History"
              >
                <History className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {response && (
            <motion.div
              key={response.type === 'suggestions' ? 'suggestions' : 'clarification'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {response.type === 'clarification' ? (
                <div className="bg-zinc-900 text-white p-6 rounded-3xl shadow-xl space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-zinc-800 rounded-xl">
                      <MessageSquare className="w-6 h-6 text-zinc-400" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">I need a bit more info</h3>
                      <p className="text-zinc-400 text-sm">To give you the best subject lines, could you clarify:</p>
                    </div>
                  </div>
                  <p className="text-xl font-medium leading-relaxed italic">
                    "{response.clarifyingQuestion}"
                  </p>
                  <button
                    onClick={() => handleRefine(response.clarifyingQuestion || '')}
                    className="w-full bg-white text-zinc-900 py-3 rounded-xl font-medium hover:bg-zinc-100 transition-all flex items-center justify-center gap-2"
                  >
                    Answer Question
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                      <Mail className="w-5 h-5" />
                      Suggested Subject Lines
                    </h2>
                    <button
                      onClick={() => handleGenerate()}
                      className="text-sm text-zinc-500 hover:text-zinc-900 flex items-center gap-1 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Regenerate
                    </button>
                  </div>
                  <div className="grid gap-3">
                    {response.suggestions?.map((suggestion, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group bg-white border border-zinc-200 p-4 rounded-2xl flex items-center justify-between hover:border-zinc-400 hover:shadow-md transition-all cursor-default"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-mono text-zinc-400 w-4">
                            {(index + 1).toString().padStart(2, '0')}
                          </span>
                          <p className="text-zinc-800 font-medium">{suggestion}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(suggestion, index)}
                          className={`p-2 rounded-xl transition-all ${
                            copiedIndex === index 
                              ? 'bg-green-50 text-green-600' 
                              : 'bg-zinc-50 text-zinc-400 opacity-0 group-hover:opacity-100 hover:bg-zinc-100 hover:text-zinc-900'
                          }`}
                        >
                          {copiedIndex === index ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Modal/Overlay */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-zinc-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowHistory(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <History className="w-5 h-5" />
                    Recent Generations
                  </h3>
                  <button onClick={() => setShowHistory(false)} className="text-zinc-400 hover:text-zinc-900">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {history.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 hover:border-zinc-300 transition-all cursor-pointer group"
                      onClick={() => {
                        setResponse(item.response);
                        setInput(item.input);
                        setShowHistory(false);
                      }}
                    >
                      <p className="text-xs font-medium text-zinc-400 mb-1 uppercase tracking-wider">Input</p>
                      <p className="text-zinc-700 line-clamp-2 text-sm mb-3">{item.input}</p>
                      <div className="flex items-center gap-2 text-zinc-900 font-semibold text-sm">
                        View Suggestions
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="pt-12 text-center text-zinc-400 text-xs">
          <p>© 2026 Academic Subject Line Assistant</p>
          <p className="mt-1">Designed for students, powered by Gemini AI.</p>
        </footer>
      </div>
    </div>
  );
}

