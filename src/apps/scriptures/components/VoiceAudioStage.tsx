/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  AudioWaveform,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  Bell,
  Play,
  Square,
  Copy,
  Check,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { audioService, VoiceOption } from '../services/audioService';

interface VoiceAudioStageProps {
  onSaveToNotes?: (text: string) => void;
}

export const VoiceAudioStage: React.FC<VoiceAudioStageProps> = ({ onSaveToNotes }) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [dictationText, setDictationText] = useState<string>('');
  const [verbatimBackup, setVerbatimBackup] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [rate, setRate] = useState<number>(1.0);
  const [testText, setTestText] = useState<string>(
    'The truth in alignment with God and His will compiled and restored this volume so that all who seek righteousness may read and understand directly.'
  );

  useEffect(() => {
    const available = audioService.getVoices();
    setVoices(available);
    if (available.length > 0 && !selectedVoice) {
      setSelectedVoice(available[0].name);
    }
  }, []);

  const handleToggleDictation = () => {
    if (isRecording) {
      audioService.stopListening();
      setIsRecording(false);
    } else {
      const started = audioService.startListening(
        (verbatimTranscript) => {
          setDictationText(verbatimTranscript);
          setVerbatimBackup(verbatimTranscript);
        },
        (err) => {
          console.warn('Dictation error:', err);
          setIsRecording(false);
        }
      );
      if (started) setIsRecording(true);
    }
  };

  const handleRevertVerbatim = () => {
    if (verbatimBackup) {
      setDictationText(verbatimBackup);
    }
  };

  const handleCopy = () => {
    if (!dictationText) return;
    navigator.clipboard.writeText(dictationText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestSpeech = () => {
    if (selectedVoice) {
      audioService.setVoice(selectedVoice);
    }
    audioService.setRate(rate);
    audioService.speak(testText);
  };

  const handleStopSpeech = () => {
    audioService.stop();
  };

  const handlePlayChime = () => {
    audioService.playSacredChime();
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-8 text-[#F0F6FC]">
      {/* Stage Header */}
      <div className="space-y-3 border-b border-[#30363D] pb-6">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#DC143C]/20 text-[#DC143C] text-xs font-mono font-bold border border-[#DC143C]/30">
            Function 6 • Voice & Audio Studio
          </span>
          <span className="text-xs text-stone-400 font-mono">
            Verbatim Input Protection & Local Speech Synthesis
          </span>
        </div>
        <h2 className="font-title text-2xl sm:text-3xl font-extrabold text-[#F0F6FC]">
          Speech Recognition & Sacred Audio Synthesis
        </h2>
        <p className="font-ui text-sm text-stone-300 max-w-2xl leading-relaxed">
          Record literal voice notes with guaranteed protection against silent rewrites, or configure
          natural local speech synthesis for hands-free reading and prayer contemplation.
        </p>
      </div>

      {/* Voice Dictation Studio with Verbatim Input Protection */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-[#DC143C]" />
            <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
              Literal Voice-to-Text Dictation
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[11px] border border-emerald-500/30 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Anti-Rewrite Protection Active</span>
          </span>
        </div>

        <p className="text-xs text-stone-300 leading-relaxed">
          Speak your prayers, scripture reflections, or study inquiries. Your verbatim words are
          preserved exactly in memory with a 1-step revert control.
        </p>

        {/* Recording Toggle Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleDictation}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs transition-all cursor-pointer ${
              isRecording
                ? 'bg-[#DC143C] text-white animate-pulse ring-4 ring-[#DC143C]/30 shadow-lg'
                : 'bg-[#0D1117] hover:bg-[#21262D] text-[#F0F6FC] border border-[#30363D]'
            }`}
          >
            {isRecording ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-stone-400" />}
            <span>{isRecording ? 'Listening (Click to Stop)...' : 'Start Voice Dictation'}</span>
          </button>

          {verbatimBackup && (
            <button
              onClick={handleRevertVerbatim}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#21262D] hover:bg-[#30363D] text-xs text-[#D4AF37] font-medium border border-[#30363D] transition-colors cursor-pointer"
              title="Restore original exact spoken transcript in 1 tap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>1-Step Revert to Spoken Input</span>
            </button>
          )}
        </div>

        {/* Live Transcript Display Box */}
        <div className="space-y-2">
          <label className="block text-xs font-mono text-stone-400">
            Current Verbatim Transcription:
          </label>
          <textarea
            value={dictationText}
            onChange={(e) => setDictationText(e.target.value)}
            placeholder="Spoken words will appear here in real time..."
            rows={4}
            className="w-full p-3.5 rounded-2xl bg-[#0D1117] border border-[#30363D] text-xs sm:text-sm text-[#F0F6FC] placeholder-stone-600 focus:outline-hidden focus:border-[#D4AF37]/50 font-ui"
          />

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[11px] font-mono text-stone-500">
              {dictationText.length} characters • Zero telemetry
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!dictationText}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#21262D] hover:bg-[#30363D] text-stone-300 disabled:opacity-40 text-xs cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              {onSaveToNotes && (
                <button
                  onClick={() => onSaveToNotes(dictationText)}
                  disabled={!dictationText}
                  className="px-3 py-1 rounded-lg bg-[#DC143C] text-white disabled:opacity-40 text-xs font-semibold cursor-pointer"
                >
                  Save to Notes
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Voice Synthesizer & Harmonic Sacred Chime */}
      <div className="p-6 rounded-3xl bg-[#161B22] border border-[#30363D] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-title text-lg font-bold text-[#F0F6FC]">
              Offline Speech Synthesis & Sacred Chimes
            </h3>
          </div>

          <button
            onClick={handlePlayChime}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-mono font-bold border border-amber-500/30 cursor-pointer"
            title="Play 432Hz & 528Hz Harmonic Sacred Chime"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Harmonic Chime</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* Voice Selection */}
          <div className="space-y-1.5">
            <label className="block text-stone-400 font-mono">Speech Voice:</label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#0D1117] border border-[#30363D] text-[#F0F6FC] text-xs focus:outline-hidden"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Rate Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-stone-400">
              <span>Playback Rate:</span>
              <span className="text-[#D4AF37] font-bold">{rate}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full accent-[#DC143C] cursor-pointer"
            />
          </div>
        </div>

        {/* Test Speech Sample */}
        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={handleTestSpeech}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DC143C] text-white text-xs font-semibold hover:bg-[#b01030] cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Test Voice Synthesis</span>
          </button>

          <button
            onClick={handleStopSpeech}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#21262D] text-stone-300 hover:text-white text-xs font-semibold cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Stop Speech</span>
          </button>
        </div>
      </div>
    </div>
  );
};
