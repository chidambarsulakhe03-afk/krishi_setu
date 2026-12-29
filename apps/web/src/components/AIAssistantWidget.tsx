import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Sparkles,
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Volume2,
  VolumeX,
  RotateCcw,
  Maximize2,
  Minimize2,
  ShieldCheck,
  HelpCircle,
  Leaf
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  source?: string;
  disclaimer?: string;
}

export const AIAssistantWidget: React.FC = () => {
  const { language, t, user } = useAuth();
  const role = user?.activeRole || 'farmer';
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [aiStatus, setAiStatus] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const defaultAssistantTexts = (t as any).aiAssistant || {
    title: 'Kisan AI Sahayak',
    subtitle: 'Smart Agro & Farming Advisory',
    askPlaceholder: 'Ask anything about crops, pests, fertilizer, or soil...',
    send: 'Ask AI',
    thinking: 'Analyzing agronomic advisory...',
    disclaimer: 'Guidance powered by AI & agronomy standards. Verify critical field treatments with local KVK.',
    suggestions: [
      'What fertilizer is best for wheat in winter?',
      'How to prevent blight in tomatoes?',
      'Subsidies available for drip irrigation?',
      'Optimal sowing temperature for pulses?'
    ]
  };
  const roleAssistantTexts: Record<string, any> = {
    buyer: {
      title: 'KrushiSetu Buyer Assistant',
      subtitle: 'Crop sourcing, quality and mandi support',
      askPlaceholder: 'Ask about crop grades, sourcing, offers or logistics...',
      thinking: 'Preparing buyer guidance...',
      suggestions: [
        'How do I compare two paddy offers?',
        'What should I check when inspecting a crop lot?',
        'How can I plan transport for a bulk purchase?'
      ],
      welcome: language === 'kn'
        ? 'ನಮಸ್ಕಾರ! ಬೆಳೆ ಖರೀದಿ, ಗುಣಮಟ್ಟ, ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಸಾಗಣೆ ಕುರಿತು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.'
        : 'Hello! I can help with crop sourcing, quality checks, mandi workflows, offers and logistics. Check Mandi Rates in KrushiSetu for current prices.'
    },
    seller: {
      title: 'KrushiSetu Supplier Assistant',
      subtitle: 'Agri products, orders and equipment support',
      askPlaceholder: 'Ask about listings, stock, orders or delivery...',
      thinking: 'Preparing supplier guidance...',
      suggestions: [
        'What details should I include in a product listing?',
        'How should I prepare an order for dispatch?',
        'What information should an equipment listing show?'
      ],
      welcome: language === 'kn'
        ? 'ನಮಸ್ಕಾರ! ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಪಟ್ಟಿ, ದಾಸ್ತಾನು, ಆದೇಶ ಮತ್ತು ವಿತರಣೆಯಲ್ಲಿ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.'
        : 'Hello! I can help with agricultural product listings, inventory, customer orders, equipment bookings and delivery.'
    },
    expert: {
      title: 'KrushiSetu Expert Assistant',
      subtitle: 'Agriculture and veterinary professional reference',
      askPlaceholder: 'Ask about agricultural or veterinary references...',
      thinking: 'Preparing professional reference...',
      suggestions: [
        'What details are useful in a crop case history?',
        'How can I structure a farmer consultation?',
        'What should I consider when assessing livestock symptoms?'
      ],
      welcome: language === 'kn'
        ? 'ನಮಸ್ಕಾರ! ಕೃಷಿ ಮತ್ತು ಪಶುವೈದ್ಯಕೀಯ ವೃತ್ತಿಪರ ಉಲ್ಲೇಖ ಮಾಹಿತಿಯಲ್ಲಿ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.'
        : 'Hello! I can help with agricultural and veterinary reference questions. Treat responses as informational support, not a substitute for examination.'
    },
    admin: {
      title: 'KrushiSetu Platform Assistant',
      subtitle: 'Platform workflow support',
      askPlaceholder: 'Ask about using KrushiSetu...',
      thinking: 'Preparing platform guidance...',
      suggestions: [
        'How do I navigate the platform?',
        'Where can I review market activity?',
        'How do role-specific dashboards work?'
      ],
      welcome: language === 'kn'
        ? 'ನಮಸ್ಕಾರ! KrushiSetu ವೇದಿಕೆಯ ಸಾಮಾನ್ಯ ಬಳಕೆ ಮತ್ತು ಕಾರ್ಯಪ್ರವಾಹಗಳ ಬಗ್ಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.'
        : 'Hello! I can help with general KrushiSetu workflows and platform navigation. I cannot access private account data.'
    }
  };
  const assistantTexts = {
    ...defaultAssistantTexts,
    ...((language === 'en' || language === 'kn') ? roleAssistantTexts[role] || {} : {})
  };
  const locale = { en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN', mr: 'mr-IN' }[language];
  const assistantDisclaimer = language === 'hi' || language === 'mr'
    ? assistantTexts.disclaimer
    : role === 'farmer'
    ? 'ICAR & Agronomy Standard Advisory'
    : role === 'buyer'
      ? 'Market guidance; verify current rates and lot details'
      : role === 'expert'
        ? 'Informational reference; use professional judgment'
        : role === 'seller'
          ? 'Supplier guidance; verify orders and terms'
          : 'General platform guidance';

  // Initialize with welcoming message when opened
  useEffect(() => {
    setMessages([{
      id: `welcome-${role}-${language}`,
      sender: 'assistant',
      text: assistantTexts.welcome,
      timestamp: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
      source: 'KrushiSetu AI Assistant'
    }]);
  }, [role, language]);

  // Fetch AI status
  useEffect(() => {
    if (role === 'expert') return;
    api.getAIStatus()
      .then((res) => {
        if (res.success && res.data) {
          setAiStatus(res.data);
        }
      })
      .catch(() => {});
  }, [role]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Format history for context
      const history = messages.slice(-6).map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        text: m.text
      }));

      const response = await api.askAIAssistant({
        query: textToSend,
        history,
        language,
        role
      });

      if (response.success && response.data) {
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          sender: 'assistant',
          text: response.data.answer || 'Thank you for your question.',
          timestamp: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
          source: response.data.source,
          disclaimer: response.data.disclaimer
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error(response.error || 'Failed to get advisory.');
      }
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: assistantTexts.chatError,
        timestamp: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = (messageId: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = locale;
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleClearHistory = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingId(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: assistantTexts.historyCleared,
        timestamp: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  if (role === 'expert') return null;

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-2.5 bg-gradient-to-r from-forest-800 to-forest-700 hover:from-forest-700 hover:to-forest-600 text-white py-3 px-4.5 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5 border border-forest-600/40"
          aria-label="Open Kisan AI Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-accent animate-bounce" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-accent rounded-full animate-ping" />
          </div>
          <span className="font-semibold text-sm tracking-wide flex items-center gap-1.5">
            {assistantTexts.title}
            <Sparkles className="w-3.5 h-3.5 text-accent" />
          </span>
        </button>
      )}

      {/* Chat Window / Drawer */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 z-50 bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 ${
            isExpanded
              ? 'w-[95vw] sm:w-[600px] h-[85vh] max-h-[800px]'
              : 'w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh]'
          }`}
          role="dialog"
          aria-labelledby="ai-chat-title"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-white p-4 flex items-center justify-between border-b border-forest-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-forest-700/80 border border-forest-600/50 flex items-center justify-center shadow-inner">
                <Bot className="w-6 h-6 text-accent" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 id="ai-chat-title" className="font-bold text-sm tracking-wide">
                    {assistantTexts.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-forest-700 text-accent">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    {aiStatus?.geminiConfigured ? 'Gemini 2.5' : 'Smart AI'}
                  </span>
                </div>
                <p className="text-[11px] text-forest-200">{assistantTexts.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearHistory}
                className="p-1.5 text-forest-200 hover:text-white hover:bg-forest-700/60 rounded-lg transition"
                title="Reset conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:block p-1.5 text-forest-200 hover:text-white hover:bg-forest-700/60 rounded-lg transition"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                  setIsOpen(false);
                }}
                className="p-1.5 text-forest-200 hover:text-white hover:bg-forest-700/60 rounded-lg transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Conversation Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-7 h-7 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center shrink-0 mt-0.5">
                    <Leaf className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-forest-800 text-white rounded-br-xs'
                      : 'bg-white text-slate-800 border border-gray-100 rounded-bl-xs'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.text}</div>

                  {msg.source && (
                    <div className="mt-2 pt-1.5 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400">
                      <span>Source: {msg.source}</span>
                      {'speechSynthesis' in window && (
                        <button
                          onClick={() => handleSpeak(msg.id, msg.text)}
                          className="flex items-center gap-1 text-forest-700 hover:text-forest-900 font-medium ml-2"
                          title="Listen to advisory"
                        >
                          {speakingId === msg.id ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                              <span className="text-red-500">Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  <div
                    className={`mt-1 text-[9px] ${
                      msg.sender === 'user' ? 'text-forest-200 text-right' : 'text-gray-400 text-right'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-xl bg-forest-800 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center shrink-0 mt-0.5">
                  <Leaf className="w-4 h-4" />
                </div>
                <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-xs p-3 text-xs text-gray-600 shadow-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-forest-600 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-forest-600 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-forest-600 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] text-gray-500 ml-1">{assistantTexts.thinking}</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Suggestions */}
          {messages.length <= 2 && (
            <div className="px-4 py-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto no-scrollbar">
              {assistantTexts.suggestions.map((suggestion: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => handleSend(suggestion)}
                  disabled={isLoading}
                  className="shrink-0 text-[11px] bg-forest-50 hover:bg-forest-100 text-forest-800 px-3 py-1 rounded-full border border-forest-200/60 transition text-left"
                >
                  💡 {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Footer Input Area */}
          <div className="p-3 bg-white border-t border-gray-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={assistantTexts.askPlaceholder}
                disabled={isLoading}
                className="flex-1 bg-gray-50 border border-gray-200 focus:border-forest-700 focus:bg-white rounded-xl px-3.5 py-2 text-xs text-slate-800 outline-none transition"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-forest-800 hover:bg-forest-700 disabled:opacity-40 text-white p-2 rounded-xl transition flex items-center justify-center shrink-0"
                aria-label={assistantTexts.send}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-2 flex items-center justify-between text-[10px] text-gray-400 px-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-forest-600" />
                {assistantDisclaimer}
              </span>
              <span>1800-180-1551</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
