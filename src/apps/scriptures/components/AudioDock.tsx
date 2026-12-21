/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  AudioWaveform,
  ChevronDown,
  ChevronUp,
  Bell,
  Gauge
} from 'lucide-react';
import { audioService, SpeechPlaybackState, VoiceOption } from '../services/audioService';

interface AudioDockProps {
  currentPassageTitle?: string;
  currentTextSnippet?: string;
  onPrevChunk?: () => void;
  onNextChunk?: () => void;
  onPlayCurrent?: () => void;
}

export const AudioDock: React.FC<AudioDockProps> = ({
  currentPassageTitle = 'Scripture Narrative Read-Along',
  currentTextSnippet = 'Select any section or paragraph to hear spoken aloud.',
  onPrevChunk,
  onNextChunk,
  onPlayCurrent
}) => {
  const [playbackState, setPlaybackState] = useState<SpeechPlaybackState>(audioService.getState());
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = audioService.subscribe((state) => {
      setPlaybackState(state);
    });
    setVoices(audioService.getVoices());
    return () => unsubscribe();
  }, []);

  const handleTogglePlay = () => {
    if (playbackState.isPlaying) {
      if (playbackState.isPaused) {
        audioService.resume();
      } else {
        audioService.pause();
      }
    } else {
      if (onPlayCurrent) {
        onPlayCurrent();
      } else {
        audioService.speak(currentTextSnippet);
      }
    }
  };

  const handleStop = () => {
    audioService.stop();
  };

  const handleSpeedCycle = () => {
    const speeds = [0.75, 1.0, 1.25, 1.5];
    const currentIndex = speeds.indexOf(playbackState.rate);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    audioService.setRate(nextSpeed);
  };

  const handleToggleMute = () => {
    if (isMuted) {
      audioService.setVolume(1.0);
      setIsMuted(false);
    } else {
      audioService.setVolume(0);
      setIsMuted(true);
    }
  };

  const handlePlayChime = () => {
    audioService.playSacredChime();
  };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 bg-[#161B22]/95 backdrop-blur-md border-t border-[#30363D] shadow-2xl transition-all duration-300 no-print`}
      role="region"
      aria-label="Zone 4 Persistent Audio Dock"
    >
      {/* Mini Toggle Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
        {/* Left: Passage Title & Waveform Indicator */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded-md text-stone-400 hover:text-white hover:bg-[#21262D] cursor-pointer"
            title={isCollapsed ? 'Expand Audio Dock' : 'Collapse Audio Dock'}
          >
            {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2 truncate">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                playbackState.isPlaying && !playbackState.isPaused
                  ? 'bg-[#DC143C] text-white animate-pulse'
                  : 'bg-[#21262D] text-stone-400'
              }`}
            >
              <AudioWaveform className="w-4 h-4" />
            </div>

            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-[#F0F6FC] truncate">
                {currentPassageTitle}
              </span>
              <span className="text-[10px] text-stone-400 font-mono truncate hidden sm:inline">
                {playbackState.isPlaying
                  ? playbackState.isPaused
                    ? 'Paused'
                    : 'Reading Aloud...'
                  : 'Ready to Read Aloud'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Playback Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onPrevChunk && (
            <button
              onClick={onPrevChunk}
              className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-[#21262D] cursor-pointer"
              title="Previous Paragraph"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={handleTogglePlay}
            className={`p-2.5 rounded-full font-bold shadow-md transition-transform active:scale-95 cursor-pointer ${
              playbackState.isPlaying && !playbackState.isPaused
                ? 'bg-[#DC143C] text-white ring-2 ring-[#DC143C]/40'
                : 'bg-[#D4AF37] text-stone-950 hover:bg-[#c49f27]'
            }`}
            title={playbackState.isPlaying && !playbackState.isPaused ? 'Pause' : 'Play Aloud'}
          >
            {playbackState.isPlaying && !playbackState.isPaused ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={handleStop}
            className="p-2 rounded-full text-stone-400 hover:text-rose-400 hover:bg-[#21262D] cursor-pointer"
            title="Stop Speech"
          >
            <Square className="w-3.5 h-3.5" />
          </button>

          {onNextChunk && (
            <button
              onClick={onNextChunk}
              className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-[#21262D] cursor-pointer"
              title="Next Paragraph"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right: Rate, Voice Selection, Sacred Chime, Volume */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Rate Button */}
          <button
            onClick={handleSpeedCycle}
            className="px-2 py-1 rounded-md bg-[#21262D] hover:bg-[#30363D] text-[#D4AF37] text-xs font-mono font-bold cursor-pointer"
            title="Cycle Playback Speed (0.75x, 1x, 1.25x, 1.5x)"
          >
            {playbackState.rate}x
          </button>

          {/* Sacred Chime Button */}
          <button
            onClick={handlePlayChime}
            className="p-1.5 rounded-lg text-amber-300 hover:text-amber-200 hover:bg-amber-950/40 border border-amber-500/30 transition-colors cursor-pointer"
            title="Play Sacred Harmonic Chime (432Hz & 528Hz)"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>

          {/* Mute Button */}
          <button
            onClick={handleToggleMute}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#21262D] cursor-pointer hidden sm:inline-flex"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Voice selector dropdown (when available) */}
          {voices.length > 0 && !isCollapsed && (
            <select
              value={playbackState.selectedVoiceName || ''}
              onChange={(e) => audioService.setVoice(e.target.value)}
              className="bg-[#21262D] text-[#F0F6FC] text-[11px] rounded-lg border border-[#30363D] px-2 py-1 focus:outline-hidden max-w-[110px] hidden md:inline-block truncate cursor-pointer"
              title="Select Speech Synthesis Voice"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </div>
  );
};
