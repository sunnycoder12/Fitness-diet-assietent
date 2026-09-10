import React from 'react';
import { Mic, MicOff, Square } from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';

interface VoiceButtonProps {
  onTranscript: (text: string) => void;
  onError?: (err: string) => void;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({ onTranscript, onError }) => {
  const { isListening, speechSupported, startListening, stopListening } = useVoice();

  if (!speechSupported) {
    return (
      <button
        type="button"
        disabled
        title="Voice recognition is not supported in this browser"
        className="p-2 text-slate-300 rounded cursor-not-allowed"
      >
        <MicOff className="w-4 h-4 stroke-[1.75]" />
      </button>
    );
  }

  const handleClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(onTranscript, onError);
    }
  };

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        onClick={handleClick}
        title={isListening ? "Stop listening" : "Voice input"}
        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-colors flex items-center justify-center shrink-0 border ${
          isListening
            ? 'bg-red-50 border-red-200 text-red-600'
            : 'border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50'
        }`}
      >
        {isListening ? (
          <Square className="w-4 h-4 fill-current stroke-[2]" />
        ) : (
          <Mic className="w-4 h-4 stroke-[1.75]" />
        )}
      </button>

      {/* Floating listening status chip */}
      {isListening && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded shadow-subtle flex items-center gap-1.5 whitespace-nowrap">
          <div className="flex items-center gap-0.5">
            <span className="voice-indicator-bar !bg-red-400"></span>
            <span className="voice-indicator-bar !bg-red-400"></span>
            <span className="voice-indicator-bar !bg-red-400"></span>
          </div>
          <span>Listening...</span>
        </div>
      )}
    </div>
  );
};
