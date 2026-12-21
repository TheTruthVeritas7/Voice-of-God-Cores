/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  Mic,
  MicOff,
  Sparkles,
  Heart,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Info
} from 'lucide-react';
import { askStudyAssistantWithProvenance, AI_ASSISTANT_DISCLAIMER } from '../services/studyAssistant';
import { describeProvenance } from '../../../core/provenance';
import { audioService } from '../services/audioService';
import {
  detectGriefOrMourning,
  LOCKDOWN_CONTENT,
  LockdownState,
  INITIAL_LOCKDOWN_STATE,
  resetLockdown
} from '../services/wordsFromTheDeadService';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  rawUserInput?: string; // Verbatim backup
}

interface ConversationalPanelProps {
  isOpen: boolean;
  onClose: () => void;
  direction?: 'ltr' | 'rtl';
  onNavigateToFunction: (fn: 'canon' | 'story' | 'legal' | 'veritas' | 'priesthood' | 'audio' | 'wellbeing') => void;
}

export const ConversationalPanel: React.FC<ConversationalPanelProps> = ({
  isOpen,
  onClose,
  direction = 'ltr',
  onNavigateToFunction
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hey, how would you like to study today?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [rawInputBackup, setRawInputBackup] = useState<string>(''); // For 1-step undo
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [lockdownState, setLockdownState] = useState<LockdownState>(INITIAL_LOCKDOWN_STATE);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, lockdownState]);

  // If panel is closed while speaking or in lockdown, safely halt audio
  const handleClosePanel = () => {
    if (lockdownState.stage !== 'idle') {
      audioService.stop();
      setLockdownState(resetLockdown());
    }
    onClose();
  };

  if (!isOpen) return null;

  // Words From the Dead: cancel and release lockdown immediately
  const handleDeclineLockdown = () => {
    audioService.stop();
    setLockdownState(resetLockdown());
    setMessages((prev) => [
      ...prev,
      {
        id: `declined-${Date.now()}`,
        sender: 'assistant',
        text: 'Words From the Dead inquiry declined. Spoken-word lockdown released. Both protective gates reset to zero. Returned to regular scripture study.',
        timestamp: Date.now()
      }
    ]);
  };

  // Words From the Dead: advance from Opening Notice to Gate 1 (Analytical Warning)
  const handleAdvanceToGate1 = () => {
    setLockdownState((prev) => ({
      ...prev,
      stage: 'gate1',
      isSpeaking: true
    }));
    audioService.speak(LOCKDOWN_CONTENT.gate1.spokenText, 0, () => {
      setLockdownState((prev) => ({ ...prev, isSpeaking: false }));
    });
  };

  // Words From the Dead: confirm Gate 1 and advance to Gate 2 (Emotional Warning)
  const handleAdvanceToGate2 = () => {
    setLockdownState((prev) => ({
      ...prev,
      stage: 'gate2',
      gate1Confirmed: true,
      isSpeaking: true
    }));
    audioService.speak(LOCKDOWN_CONTENT.gate2.spokenText, 0, () => {
      setLockdownState((prev) => ({ ...prev, isSpeaking: false }));
    });
  };

  // Words From the Dead: confirm Gate 2, deliver scripture comfort, and release lockdown
  const handleResolveLockdown = () => {
    setLockdownState((prev) => ({
      ...prev,
      stage: 'resolved',
      gate2Confirmed: true,
      isSpeaking: true
    }));

    setMessages((prev) => [
      ...prev,
      {
        id: `resolved-${Date.now()}`,
        sender: 'assistant',
        text: LOCKDOWN_CONTENT.resolution.displayScripture,
        timestamp: Date.now()
      }
    ]);

    audioService.speak(LOCKDOWN_CONTENT.resolution.spokenText, 0, () => {
      setLockdownState(resetLockdown());
    });
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading || lockdownState.stage !== 'idle') return;

    // Save exact verbatim input before any processing for 1-step revert
    setRawInputBackup(text);

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
      rawUserInput: text
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Check for Words From the Dead (Grief / Mourning trigger)
    if (detectGriefOrMourning(text)) {
      audioService.playSacredChime();
      setLockdownState({
        stage: 'opening',
        isSpeaking: true,
        gate1Confirmed: false,
        gate2Confirmed: false,
        activeTriggerPrompt: text
      });

      // Spoken-word opening notice: cannot mute or input until audio finishes
      audioService.speak(LOCKDOWN_CONTENT.opening.spokenText, 0, () => {
        setLockdownState((prev) => ({ ...prev, isSpeaking: false }));
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await askStudyAssistantWithProvenance(text);
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `${response.text}\n\n— ${describeProvenance(response.provenance)}`,
        timestamp: Date.now()
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: 'Unable to reach online study service. Using offline scripture reference.',
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVoiceDictation = () => {
    if (lockdownState.stage !== 'idle') return;
    if (isRecording) {
      audioService.stopListening();
      setIsRecording(false);
    } else {
      const started = audioService.startListening(
        (transcript) => {
          setInput(transcript);
          setRawInputBackup(transcript);
        },
        (error) => {
          console.warn('Voice dictation error:', error);
          setIsRecording(false);
        }
      );
      if (started) {
        setIsRecording(true);
      }
    }
  };

  // 1-Step Undo/Revert Input: restores user's verbatim input into the editor
  const handleRevertInput = () => {
    if (rawInputBackup && lockdownState.stage === 'idle') {
      setInput(rawInputBackup);
    }
  };

  const isWwjd =
    lockdownState.stage === 'idle' &&
    (input.toLowerCase().includes('wwjd') ||
      input.toLowerCase().includes('what would jesus do'));

  const isInLockdown = lockdownState.stage !== 'idle';

  return (
    <aside
      className="bg-white/95 backdrop-blur-md border-r border-stone-200 h-full flex flex-col shadow-lg overflow-hidden no-print z-30"
      role="complementary"
      aria-label="Veritas 7 Assistant"
    >
      {/* Panel Header */}
      <div className="p-4 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-xl ${
              isInLockdown
                ? 'bg-amber-100 text-amber-800 animate-pulse'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {isInLockdown ? (
              <Lock className="w-4 h-4 text-amber-700" />
            ) : (
              <MessageSquare className="w-4 h-4 text-blue-600" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-title text-sm font-bold text-stone-900">
                Veritas 7
              </h3>
              {isInLockdown && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-600 text-white tracking-wider">
                  LOCKED
                </span>
              )}
            </div>
            <p className="font-ui text-[11px] text-stone-500">
              {isInLockdown
                ? 'Words From the Dead Protocol'
                : 'Linguistic & Study Companion'}
            </p>
          </div>
        </div>

        <button
          onClick={handleClosePanel}
          className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
          aria-label="Close Veritas 7"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Words From the Dead: Spoken-Word Lockdown Gate Warning Card */}
      {lockdownState.stage === 'opening' && (
        <div className="mx-3 mt-3 p-3.5 rounded-2xl bg-amber-50/95 border-2 border-amber-300 shadow-md space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 pb-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="font-title text-xs font-bold text-amber-950 uppercase tracking-wide">
                {LOCKDOWN_CONTENT.opening.badge}
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full font-bold">
              Lockdown Active
            </span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-950 mb-1">
              {LOCKDOWN_CONTENT.opening.title}
            </h4>
            <p className="text-[11px] leading-relaxed text-amber-900/90">
              {LOCKDOWN_CONTENT.opening.displaySummary}
            </p>
          </div>

          {lockdownState.isSpeaking ? (
            <div className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300 flex items-center gap-2.5 text-xs text-amber-950">
              <Volume2 className="w-4 h-4 text-amber-700 animate-bounce shrink-0" />
              <span className="font-medium animate-pulse">
                Speaking notice aloud... (Mute and input are locked)
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={handleAdvanceToGate1}
                className="w-full py-2 px-3 rounded-xl bg-amber-800 text-white text-xs font-bold hover:bg-amber-900 transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{LOCKDOWN_CONTENT.opening.proceedLabel}</span>
              </button>
              <button
                onClick={handleDeclineLockdown}
                className="w-full py-1.5 px-3 rounded-xl bg-stone-200/90 text-stone-700 text-xs font-semibold hover:bg-stone-300 hover:text-stone-900 transition-colors cursor-pointer"
              >
                {LOCKDOWN_CONTENT.opening.cancelLabel}
              </button>
            </div>
          )}
        </div>
      )}

      {lockdownState.stage === 'gate1' && (
        <div className="mx-3 mt-3 p-3.5 rounded-2xl bg-amber-50/95 border-2 border-amber-300 shadow-md space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="font-title text-xs font-bold text-amber-950 uppercase tracking-wide">
                {LOCKDOWN_CONTENT.gate1.badge}
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full font-bold">
              Gate 1 of 2
            </span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-950 mb-1">
              {LOCKDOWN_CONTENT.gate1.title}
            </h4>
            <p className="text-[11px] leading-relaxed text-amber-900/90">
              {LOCKDOWN_CONTENT.gate1.displaySummary}
            </p>
          </div>

          {lockdownState.isSpeaking ? (
            <div className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300 flex items-center gap-2.5 text-xs text-amber-950">
              <Volume2 className="w-4 h-4 text-amber-700 animate-bounce shrink-0" />
              <span className="font-medium animate-pulse">
                Speaking Gate 1 safeguard aloud... (Mute and input are locked)
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={handleAdvanceToGate2}
                className="w-full py-2 px-3 rounded-xl bg-amber-800 text-white text-xs font-bold hover:bg-amber-900 transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{LOCKDOWN_CONTENT.gate1.proceedLabel}</span>
              </button>
              <button
                onClick={handleDeclineLockdown}
                className="w-full py-1.5 px-3 rounded-xl bg-stone-200/90 text-stone-700 text-xs font-semibold hover:bg-stone-300 hover:text-stone-900 transition-colors cursor-pointer"
              >
                {LOCKDOWN_CONTENT.gate1.cancelLabel}
              </button>
            </div>
          )}
        </div>
      )}

      {lockdownState.stage === 'gate2' && (
        <div className="mx-3 mt-3 p-3.5 rounded-2xl bg-amber-50/95 border-2 border-amber-300 shadow-md space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 pb-2">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-700 shrink-0" />
              <span className="font-title text-xs font-bold text-amber-950 uppercase tracking-wide">
                {LOCKDOWN_CONTENT.gate2.badge}
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full font-bold">
              Gate 2 of 2
            </span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-amber-950 mb-1">
              {LOCKDOWN_CONTENT.gate2.title}
            </h4>
            <p className="text-[11px] leading-relaxed text-amber-900/90">
              {LOCKDOWN_CONTENT.gate2.displaySummary}
            </p>
          </div>

          {lockdownState.isSpeaking ? (
            <div className="p-2.5 rounded-xl bg-amber-100/90 border border-amber-300 flex items-center gap-2.5 text-xs text-amber-950">
              <Volume2 className="w-4 h-4 text-rose-700 animate-bounce shrink-0" />
              <span className="font-medium animate-pulse">
                Speaking Gate 2 protective comfort aloud... (Mute and input are locked)
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={handleResolveLockdown}
                className="w-full py-2 px-3 rounded-xl bg-[#8A0303] text-white text-xs font-bold hover:bg-[#6D0202] transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{LOCKDOWN_CONTENT.gate2.proceedLabel}</span>
              </button>
              <button
                onClick={handleDeclineLockdown}
                className="w-full py-1.5 px-3 rounded-xl bg-stone-200/90 text-stone-700 text-xs font-semibold hover:bg-stone-300 hover:text-stone-900 transition-colors cursor-pointer"
              >
                {LOCKDOWN_CONTENT.gate2.cancelLabel}
              </button>
            </div>
          )}
        </div>
      )}

      {lockdownState.stage === 'resolved' && (
        <div className="mx-3 mt-3 p-3.5 rounded-2xl bg-emerald-50/95 border-2 border-emerald-300 shadow-md space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="font-title text-xs font-bold text-emerald-950 uppercase tracking-wide">
              {LOCKDOWN_CONTENT.resolution.badge}
            </span>
          </div>
          <p className="text-xs text-emerald-900 leading-relaxed font-serif">
            Speaking scripture comfort aloud... Releasing spoken-word lockdown in holy peace.
          </p>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl p-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#8A0303] text-white rounded-tr-xs'
                  : 'bg-stone-50 text-stone-900 border border-stone-200 rounded-tl-xs shadow-xs'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
            <span className="text-[9px] text-stone-500 mt-1 font-mono">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-stone-50 border border-stone-200 max-w-[70%]">
            <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
            <span className="text-xs text-stone-600">Consulting study concordance...</span>
          </div>
        )}
      </div>

      {/* WWJD Quick Route Alert */}
      {isWwjd && (
        <div className="mx-3 mb-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-1.5 font-medium">
            <Heart className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Route to Priesthood Sermons</span>
          </div>
          <button
            onClick={() => onNavigateToFunction('priesthood')}
            className="px-2 py-0.5 rounded-md bg-amber-600 text-white font-bold text-[10px] hover:bg-amber-700 cursor-pointer"
          >
            Open WWJD
          </button>
        </div>
      )}

      {/* Verbatim Undo / Revert Pill (when raw backup exists and not in lockdown) */}
      {!isInLockdown && rawInputBackup && rawInputBackup !== input && (
        <div className="px-3 pb-1 flex items-center justify-between text-[11px] text-stone-500">
          <span className="truncate max-w-[200px]">Literal: "{rawInputBackup}"</span>
          <button
            onClick={handleRevertInput}
            className="inline-flex items-center gap-1 text-blue-600 hover:underline cursor-pointer"
            title="Restore verbatim original transcription / input without silent changes"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Revert Input</span>
          </button>
        </div>
      )}

      {/* Input Composer */}
      <div className="p-3 bg-stone-50 border-t border-stone-200">
        <div
          className={`flex items-center gap-2 rounded-xl border p-1.5 transition-colors ${
            isInLockdown
              ? 'bg-stone-100/80 border-amber-300'
              : 'bg-white border-stone-200 focus-within:border-blue-600'
          }`}
        >
          {/* Voice Dictation Toggle (disabled during lockdown) */}
          <button
            onClick={handleToggleVoiceDictation}
            disabled={isInLockdown}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isInLockdown
                ? 'text-stone-300 cursor-not-allowed'
                : isRecording
                ? 'bg-rose-600 text-white animate-pulse'
                : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
            }`}
            title={
              isInLockdown
                ? 'Dictation locked during spoken protocol'
                : isRecording
                ? 'Listening (Click to stop)'
                : 'Voice dictation (speech-to-text)'
            }
          >
            {isRecording ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={input}
            disabled={isInLockdown}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder={
              isInLockdown
                ? lockdownState.isSpeaking
                  ? 'Spoken-word warning active (listening required)...'
                  : 'Respond to the warning above or decline...'
                : 'Ask about 115 books, epochs, WWJD...'
            }
            className={`flex-1 bg-transparent text-xs placeholder-stone-400 focus:outline-hidden px-1 ${
              isInLockdown ? 'text-stone-500 cursor-not-allowed' : 'text-stone-900'
            }`}
          />

          <button
            onClick={() => handleSend()}
            disabled={isInLockdown || !input.trim() || isLoading}
            className="p-2 rounded-lg bg-[#8A0303] text-white hover:bg-[#6D0202] disabled:opacity-40 transition-colors cursor-pointer"
            aria-label="Send inquiry"
          >
            {isInLockdown ? <Lock className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </aside>
  );
};
