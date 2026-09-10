import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Volume2, 
  VolumeX, 
  User, 
  Plus, 
  AlertCircle,
  Activity,
  Flame,
  Utensils,
  Dumbbell
} from 'lucide-react';
import { chatApi, dashboardApi } from '../services/api';
import type { ChatMessage, ChatSession, DashboardSummary } from '../types';
import { VoiceButton } from '../components/chat/VoiceButton';
import { useVoice } from '../context/VoiceContext';

const SUGGESTED_PROMPTS = [
  "What should I eat today?",
  "Give me a 30-minute workout routine.",
  "Suggest a high-protein vegetarian meal.",
  "What should I eat after exercise?",
  "Explain my BMI and daily calorie target.",
];

const cleanDisplayContent = (content: string): string => {
  if (!content) return '';
  return content
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/(?<!\w)_(.*?)(?!\w)_/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^[ \t]*[•\-\*\+]\s+/gm, '')
    .replace(/[`~•*]/g, '')
    .trim();
};

export const ChatAssistantPage: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { speak, stopSpeaking, isSpeaking, autoSpeak } = useVoice();

  // Load chat sessions & user profile context
  useEffect(() => {
    chatApi.getSessions()
      .then((res) => {
        setSessions(res.data);
        if (res.data.length > 0) {
          setActiveSessionId(res.data[0].id);
          setMessages(res.data[0].messages || []);
        } else {
          setMessages([
            {
              role: 'assistant',
              content: "Hello! I am your FitGenie AI assistant. How can I assist with your nutrition, workout schedule, or daily fitness milestones today?",
            }
          ]);
        }
      })
      .catch((err) => console.error(err));

    dashboardApi.getSummary()
      .then((res) => setSummary(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const selectSession = async (sessionId: number) => {
    setActiveSessionId(sessionId);
    try {
      const res = await chatApi.getSession(sessionId);
      setMessages(res.data.messages || []);
    } catch (e) {
      console.error(e);
    }
  };

  const startNewSession = () => {
    setActiveSessionId(undefined);
    setMessages([
      {
        role: 'assistant',
        content: "New conversation initialized. What fitness or wellness question would you like to explore?",
      }
    ]);
  };

  const handleSend = async (messageToSend?: string) => {
    const text = messageToSend || inputText;
    if (!text.trim() || isTyping) return;

    setError(null);
    setInputText('');
    
    const userMsg: ChatMessage = { role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await chatApi.sendMessage(text.trim(), activeSessionId);
      const asstMsg: ChatMessage = {
        id: res.data.message_id,
        session_id: res.data.session_id,
        role: 'assistant',
        content: res.data.response,
      };

      setMessages((prev) => [...prev, asstMsg]);
      setActiveSessionId(res.data.session_id);

      if (autoSpeak) {
        speak(cleanDisplayContent(res.data.response));
      }

      chatApi.getSessions().then((sRes) => setSessions(sRes.data));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Assistant is temporarily unavailable. Please try again.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    setInputText(transcript);
    handleSend(transcript);
  };

  return (
    <div className="h-[calc(100dvh-12rem)] sm:h-[calc(100vh-9rem)] flex flex-col lg:flex-row gap-5 pb-2 max-w-7xl mx-auto">
      {/* Main Conversation Stream */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200/80 flex items-center justify-between bg-white gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-subtle shrink-0">
              <Bot className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">FitGenie AI Assistant</h2>
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">Calibrated to your profile</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-xl hover:bg-red-100 transition cursor-pointer"
              >
                <VolumeX className="w-3.5 h-3.5 stroke-[2]" />
                <span className="hidden xs:inline sm:inline">Stop</span>
              </button>
            )}

            <button
              onClick={startNewSession}
              title="New conversation"
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3.5 py-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl border border-slate-200 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg, index) => {
            const isAsst = msg.role === 'assistant';
            const displayContent = isAsst ? cleanDisplayContent(msg.content) : msg.content;
            return (
              <div
                key={index}
                className={`flex items-start gap-3 ${isAsst ? 'justify-start' : 'justify-end'}`}
              >
                {isAsst && (
                  <div className="w-8 h-8 rounded-xl bg-slate-100 text-brand-600 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 stroke-[2]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    isAsst
                      ? 'bg-slate-50 border border-slate-200/90 text-slate-800'
                      : 'bg-slate-900 text-white font-normal'
                  }`}
                >
                  {displayContent}

                  {isAsst && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 flex items-center justify-end">
                      <button
                        onClick={() => speak(displayContent)}
                        title="Read aloud"
                        className="text-[11px] text-slate-500 hover:text-slate-900 font-semibold flex items-center gap-1.5 transition"
                      >
                        <Volume2 className="w-3.5 h-3.5 stroke-[2]" />
                        <span>Read aloud</span>
                      </button>
                    </div>
                  )}
                </div>

                {!isAsst && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    <User className="w-4 h-4 stroke-[2]" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing state */}
          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-brand-600 border border-slate-200 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]"></span>
                <span className="ml-1 text-xs text-slate-500 font-medium">FitGenie is thinking...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="px-3 py-2 sm:px-4 sm:py-2.5 border-t border-slate-100 bg-slate-50/50 overflow-x-auto no-scrollbar whitespace-nowrap flex items-center gap-1.5 sm:gap-2">
          {SUGGESTED_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="text-[11px] sm:text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 px-2.5 sm:px-3 py-1 rounded-full shadow-2xs transition cursor-pointer shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-2.5 sm:p-4 border-t border-slate-200/80 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 sm:gap-3"
          >
            <VoiceButton
              onTranscript={handleVoiceTranscript}
              onError={(err) => setError(err)}
            />

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about diet, workout, or recovery..."
              className="flex-1 text-xs py-2 px-3 sm:px-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-brand-600 transition h-10 sm:h-11"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="w-10 h-10 sm:w-11 sm:h-11 px-0 sm:px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-subtle transition disabled:opacity-40 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4 stroke-[2]" />
            </button>
          </form>
        </div>
      </div>

      {/* Right User Context Panel */}
      <div className="hidden lg:flex flex-col w-76 bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 shrink-0 space-y-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Active Profile Context</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Parameters informing AI responses</p>
        </div>

        <div className="space-y-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Flame className="w-4 h-4 text-amber-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Calorie Target</span>
            </div>
            <span className="text-sm font-extrabold text-slate-900">{summary?.metrics?.target_calories ?? 2000} kcal</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Activity className="w-4 h-4 text-brand-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Primary Goal</span>
            </div>
            <span className="text-sm font-extrabold text-slate-900">{summary?.profile?.fitness_goal || 'Wellness'}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Utensils className="w-4 h-4 text-blue-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Dietary Style</span>
            </div>
            <span className="text-sm font-extrabold text-slate-900">{summary?.profile?.diet_preference || 'Vegetarian'}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center gap-2 text-slate-500 mb-1">
              <Dumbbell className="w-4 h-4 text-teal-700" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Environment</span>
            </div>
            <span className="text-sm font-extrabold text-slate-900">{summary?.profile?.workout_preference || 'Home'}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Previous Sessions</span>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {sessions.map((sess) => (
              <button
                key={sess.id}
                onClick={() => selectSession(sess.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium truncate block transition ${
                  activeSessionId === sess.id
                    ? 'bg-slate-100 font-bold text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {sess.title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
