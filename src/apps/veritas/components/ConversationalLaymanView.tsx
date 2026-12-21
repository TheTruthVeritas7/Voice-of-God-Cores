import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  User, 
  Send, 
  Mic, 
  MicOff, 
  Paperclip, 
  X, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Globe, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  Sliders, 
  ExternalLink,
  Lock,
  Layers,
  Download
} from 'lucide-react';
import { ViewTab, ChatMessage, ChatAttachment, ProtocolEvaluation } from '../types';
import { formatLaymanText } from '../utils/mathFormatter';

interface ConversationalLaymanViewProps {
  tab: ViewTab;
  tabTitle: string;
  tabDescription: string;
  messages: ChatMessage[];
  onSendMessage: (text: string, attachment?: ChatAttachment) => Promise<void>;
  isSending: boolean;
  onProtocolExtracted?: (protocol: ProtocolEvaluation) => void;
  // Quick metrics summary props
  telemetrySummary?: {
    gateStatus: string;
    compositeScore: string;
    effectiveAAvail: number;
    quarantineWeight: string;
    auditEntriesCount: number;
  };
}

export const ConversationalLaymanView: React.FC<ConversationalLaymanViewProps> = ({
  tab,
  tabTitle,
  tabDescription,
  messages,
  onSendMessage,
  isSending,
  onProtocolExtracted,
  telemetrySummary,
}) => {
  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [showQuickMetrics, setShowQuickMetrics] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Check speech recognition support
  useEffect(() => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      setSpeechSupported(true);
      try {
        const rec = new SpeechRec();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (transcript) {
            setInputText(prev => (prev ? `${prev} ${transcript}` : transcript));
          }
        };

        rec.onerror = (e: any) => {
          console.warn('[Speech Error]:', e);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
      } catch (err) {
        console.warn('Speech recognition init error:', err);
      }
    }
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    // Scroll only the chat's own container so the Trinity menu bar never scrolls away.
    let box = messagesEndRef.current?.parentElement ?? null;
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }, [messages, isSending]);

  const toggleRecording = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Error starting speech:', err);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        type: file.type,
        dataUrl: reader.result as string,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = async () => {
    if ((!inputText.trim() && !attachment) || isSending) return;
    const textToSend = inputText;
    const attachToSend = attachment || undefined;

    setInputText('');
    setAttachment(null);

    await onSendMessage(textToSend, attachToSend);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Tab-specific prompt suggestions
  const getPromptSuggestions = () => {
    switch (tab) {
      case 'curiosity':
        return [
          'What physical properties can we measure to test this idea?',
          'How do we separate measurable Layer A data from conceptual synthesis?',
          'What happens when I log my completed bench run results?'
        ];
      case 'uce':
        return [
          'How does UC0\'s closed loop compare to the Standard Model?',
          'Why does the Standard Model fail the internal closure tolerance gate in V7?',
          'How does loop invariance ensure conservation across cycles?',
          'What does an internal closure tolerance of 1.0e-6 mean physically?'
        ];

      case 'uave':
        return [
          'What did the stratigraphic and radiocarbon data reveal at Tell-el-Hammam?',
          'How does forward continuity (Delta_t >= 0) prevent chronological errors?',
          'How do Bayesian calibration curves handle radiocarbon uncertainty?'
        ];

      case 'experiments':
        return [
          'What experiments are currently logged in the registry?',
          'Why are unexecuted experiments held with A_avail = 0?',
          'Guide me through logging a completed bench run to update the gates.'
        ];
      case 'dashboard':
      default:
        return [
          'Give me a plain-language summary of Veritas 7\'s active telemetry.',
          'What is the strict $0 non-commercial rule (non_commercial_usd = 0)?',
          'How do the three separated layers (A, B, C) prevent conflation?'
        ];
    }
  };

  return (
    <div className="flex flex-col h-[750px] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header Banner */}
      <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-bold text-slate-100">{tabTitle} (Conversational Layman View)</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/40 font-mono">
                Gemini Assistant Active
              </span>
              <span className="text-[10px] font-mono text-cyan-400/80 hidden sm:inline">
                ◈ Converging Optical Framing ◈
              </span>
            </div>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="text-[11px] text-cyan-400 font-medium">Powered by Gemini Assistant API</span>
              <span className="text-slate-600">•</span>
              <p className="text-xs text-slate-400">{tabDescription}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Universal Export Conversation */}
          <button
            onClick={() => {
              const payload = {
                exportType: 'VERITAS7_CONVERSATION_EXPORT',
                tab,
                tabTitle,
                exportedAt: new Date().toISOString(),
                nonCommercialUsd: 0,
                messagesCount: messages.length,
                messages: messages.map(m => ({
                  role: m.role,
                  timestamp: m.timestamp,
                  text: m.text,
                  isWwjdRouting: m.isWwjdRouting,
                  hasMathEvaluation: !!m.mathEvaluation
                }))
              };
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `veritas7_conversation_${tab}_${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 border border-slate-700/60 transition-colors flex items-center space-x-1.5"
            title="Export conversation history as JSON"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export Chat</span>
          </button>

          {/* Quick Metrics Toggle Button */}
          <button
            onClick={() => setShowQuickMetrics(!showQuickMetrics)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 border border-slate-700/60 transition-colors flex items-center space-x-1.5"
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>{showQuickMetrics ? 'Hide Metrics Preview' : 'Show Quick Metrics'}</span>
            {showQuickMetrics ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Optional Collapsible Quick Metrics Preview */}
      {showQuickMetrics && telemetrySummary && (
        <div className="bg-slate-950/90 border-b border-slate-800 px-6 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">Gate Status</div>
            <div className="text-xs font-bold text-emerald-400 mt-0.5">{telemetrySummary.gateStatus}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">Composite S_total</div>
            <div className="text-xs font-bold text-cyan-300 font-mono mt-0.5">{telemetrySummary.compositeScore}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">Empirical A_avail</div>
            <div className="text-xs font-bold text-slate-200 mt-0.5">
              {telemetrySummary.effectiveAAvail} (W_phys: {telemetrySummary.quarantineWeight})
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">Locked Audit Entries</div>
            <div className="text-xs font-bold text-cyan-400 font-mono mt-0.5">{telemetrySummary.auditEntriesCount}</div>
          </div>
        </div>
      )}

      {/* Scope Boundary Notice */}
      <div className="bg-cyan-950/20 border-b border-cyan-900/30 px-6 py-2.5 flex items-start space-x-2 text-[11px] text-slate-300">
        <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-cyan-300">Scope Boundary & Governance Notice:</span> Operating under experimental & computational protocol design only (<code className="text-cyan-400">non_commercial_usd = 0</code>). No automated clinical trial, medical administration, or physical fabrication permitted. Proposed experiments are UNEXECUTED / PENDING EXECUTION until laboratory results are logged.
        </div>
      </div>

      {/* Chat Message Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-lg">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-base font-bold text-slate-100">Welcome to Veritas 7 Layman Workspace</h3>
              <p className="text-xs text-slate-400">
                You can converse naturally in plain English, explore ideas, or attach notes and images. The under-the-hood engine will evaluate physical gates and layer boundaries continuously.
              </p>
            </div>

            <div className="w-full max-w-lg pt-4 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Suggested Exploration Starters</div>
              <div className="grid grid-cols-1 gap-2 text-left">
                {getPromptSuggestions().map((sugg, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInputText(sugg);
                    }}
                    className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 transition-all flex items-center justify-between group"
                  >
                    <span>{sugg}</span>
                    <span className="text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-800 border border-cyan-500/40 text-cyan-400'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className={`max-w-[85%] space-y-2 ${isUser ? 'items-end' : 'items-start'}`}>
                  {/* Message Bubble */}
                  <div
                    className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2.5 ${
                      isUser
                        ? 'bg-cyan-600/30 border border-cyan-500/40 text-slate-100 rounded-tr-none'
                        : msg.isWwjdRouting
                        ? 'bg-amber-950/40 border border-amber-500/40 text-amber-200 rounded-tl-none'
                        : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                    }`}
                  >
                    {/* Attachment preview if user sent one */}
                    {msg.attachment && (
                      <div className="p-2 rounded-lg bg-slate-900 border border-slate-700/60 space-y-1.5">
                        <div className="flex items-center space-x-2 text-[11px] text-cyan-300 font-medium">
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>{msg.attachment.name}</span>
                        </div>
                        {msg.attachment.dataUrl && msg.attachment.type.startsWith('image/') && (
                          <img
                            src={msg.attachment.dataUrl}
                            alt="Attachment preview"
                            className="max-h-48 rounded-md border border-slate-800 object-cover"
                          />
                        )}
                      </div>
                    )}

                    {/* Formatted Text Content */}
                    <div className="whitespace-pre-wrap">{formatLaymanText(msg.text)}</div>

                    {/* Grounding Sources Badge */}
                    {msg.groundingSources && msg.groundingSources.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 text-[11px] text-cyan-300 space-y-1">
                        <div className="flex items-center space-x-1.5 font-semibold">
                          <Globe className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Google Search Grounding References:</span>
                        </div>
                        <div className="space-y-0.5 pl-4">
                          {msg.groundingSources.map((g: any, gIdx: number) => (
                            <div key={gIdx} className="text-slate-400 flex items-center space-x-1">
                              <span>• {g.web?.title || g.url || 'Web Scientific Source'}</span>
                              {g.web?.uri && (
                                <a
                                  href={g.web.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-cyan-400 hover:underline inline-flex items-center"
                                >
                                  <ExternalLink className="w-3 h-3 ml-0.5" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Under-The-Hood Protocol Indicator if generated */}
                  {msg.protocolData && (
                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-cyan-900/40 text-[11px] flex items-center justify-between text-slate-400">
                      <div className="flex items-center space-x-2">
                        <Layers className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Under-the-hood protocol ready: </span>
                        <span className="font-semibold text-cyan-300">
                          {msg.protocolData.topicName}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                        Switch to Analytical View to inspect math
                      </span>
                    </div>
                  )}

                  <div className="text-[10px] text-slate-500 font-mono px-1">
                    {msg.timestamp} • {isUser ? 'You' : 'Veritas 7 Assistant'}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-xl bg-slate-800 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="p-3.5 rounded-2xl rounded-tl-none bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Veritas 7 assistant is evaluating telemetry and researching...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Attachment Pill if selected */}
      {attachment && (
        <div className="px-6 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-cyan-300">
            <Paperclip className="w-3.5 h-3.5" />
            <span className="font-medium">{attachment.name}</span>
            <span className="text-slate-500 text-[10px]">
              ({Math.round((attachment.size || 0) / 1024)} KB)
            </span>
          </div>
          <button
            onClick={() => setAttachment(null)}
            className="text-slate-400 hover:text-rose-400 p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Bar */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-2">
        <div className="flex items-center space-x-2">
          {/* File attachment button */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept="image/*,.txt,.pdf,.csv,.json"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border border-slate-800 transition-colors"
            title="Attach image, notes, or media"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Voice/Mic trigger button */}
          <button
            onClick={toggleRecording}
            className={`p-2.5 rounded-xl border transition-all ${
              isRecording
                ? 'bg-rose-500/20 border-rose-500/60 text-rose-400 animate-pulse'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border-slate-800'
            }`}
            title={isRecording ? 'Listening... click to stop' : 'Click to dictate voice prompt'}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Text Input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isRecording
                  ? 'Listening to speech...'
                  : tab === 'curiosity'
                  ? 'Ask anything or explore an idea: "What can we do with this?", "Let\'s turn this into a topic"...'
                  : `Type a plain-language question about ${tabTitle.toLowerCase()}...`
              }
              className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={(!inputText.trim() && !attachment) || isSending}
            className="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold text-xs transition-colors flex items-center space-x-1.5"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 px-1">
          <span>Non-Commercial ($0) • Gemini Assistant Helper • Press Enter to Send</span>
          <span>Switch to Analytical View anytime to view raw gate math</span>
        </div>
      </div>
    </div>
  );
};
