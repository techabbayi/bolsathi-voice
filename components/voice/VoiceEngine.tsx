'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Volume2, Sparkles, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { LanguageCode, ProposedTransaction, BusinessProfile } from '@/types';
import { translations } from '@/lib/localization';
import { ConfirmationModal } from './ConfirmationModal';

interface VoiceEngineProps {
  business: BusinessProfile;
  onRefreshData: () => void;
}

// Define SpeechRecognition interface for TypeScript
interface IWindowSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (event: Event) => void;
  onresult: (event: { resultIndex: number; results: Array<Array<{ transcript: string }>> }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
}

export function VoiceEngine({ business, onRefreshData }: VoiceEngineProps) {
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing' | 'error'>('idle');
  const [transcript, setTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [queryAnswer, setQueryAnswer] = useState<{ spokenText: string; displayText: string } | null>(null);
  const [pendingProposals, setPendingProposals] = useState<ProposedTransaction[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const recognitionRef = useRef<IWindowSpeechRecognition | null>(null);
  const t = translations[business.language] || translations.te;

  // Language tag mapping for Web Speech API
  const getLanguageTag = (lang: LanguageCode) => {
    switch (lang) {
      case 'te': return 'te-IN';
      case 'hi': return 'hi-IN';
      case 'en': return 'en-IN';
      default: return 'en-IN';
    }
  };

  useEffect(() => {
    // Check speech recognition support
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as unknown as { SpeechRecognition?: new () => IWindowSpeechRecognition }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => IWindowSpeechRecognition }).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setSpeechSupported(false);
      }
    }
  }, []);

  const speakResponse = (text: string) => {
    if (!business.voiceResponseEnabled || typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getLanguageTag(business.language);
      utterance.rate = business.voiceSpeed || 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('SpeechSynthesis error:', e);
    }
  };

  const handleStartListening = () => {
    setErrorMessage(null);
    setQueryAnswer(null);
    setTranscript('');

    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => IWindowSpeechRecognition }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => IWindowSpeechRecognition }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setErrorMessage('Speech recognition is not supported in this browser. Please use the text input below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = getLanguageTag(business.language);

      recognition.onstart = () => {
        setStatus('listening');
      };

      recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        processTranscript(text);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setStatus('idle');
        if (event.error === 'not-allowed') {
          setErrorMessage('Microphone access was denied. Please check permissions or type below.');
        } else if (event.error === 'no-speech') {
          setErrorMessage('No speech was detected. Please tap and speak again.');
        } else {
          setErrorMessage(`Speech recognition error (${event.error}). You can try again or type below.`);
        }
      };

      recognition.onend = () => {
        if (status === 'listening') {
          setStatus('idle');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: unknown) {
      console.error('Failed to start speech recognition:', err);
      setStatus('idle');
      setErrorMessage('Unable to start microphone. Please type below.');
    }
  };

  const handleStopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.warn('Error stopping speech recognition:', e);
      }
    }
    setStatus('idle');
  };

  const processTranscript = async (input: string) => {
    if (!input.trim()) return;
    setStatus('processing');
    setErrorMessage(null);

    try {
      const res = await fetch('/api/assistant/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: input,
          language: business.language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to process utterance');
      }

      setStatus('idle');

      // Check if it was a query or transaction proposals
      if (data.type === 'query' && data.queryResponse) {
        setQueryAnswer(data.queryResponse);
        speakResponse(data.queryResponse.spokenText);
      } else if (data.status === 'ready' && data.proposals?.length > 0) {
        setPendingProposals(data.proposals);
        setShowConfirmModal(true);
      } else if (data.status === 'needs_clarification') {
        const msg = data.clarificationMessage || 'Please clarify the transaction details.';
        setErrorMessage(msg);
        speakResponse(msg);
      } else {
        const msg = data.clarificationMessage || "I didn't quite catch that. Please try again.";
        setErrorMessage(msg);
        speakResponse(msg);
      }
    } catch (err: unknown) {
      setStatus('idle');
      const message = err instanceof Error ? err.message : 'Error processing voice command';
      setErrorMessage(message);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    const text = manualText.trim();
    setTranscript(text);
    setManualText('');
    processTranscript(text);
  };

  const handleDemoCommand = (command: string) => {
    setTranscript(command);
    processTranscript(command);
  };

  const demoCommands = [
    { label: 'Today 500 sales, 100 expenses, Ravi owes me 200.', text: 'Today 500 sales, 100 expenses, Ravi owes me 200.' },
    { label: 'How did I do today?', text: 'How did I do today?' },
    { label: 'Spent 100 on milk', text: 'Spent 100 on milk' },
    { label: 'Ravi paid me 100', text: 'Ravi paid me 100' },
    { label: 'Add 10 litres of milk', text: 'Add 10 litres of milk' },
    { label: 'How much milk is left?', text: 'How much milk is left?' },
    { label: 'Who owes me money?', text: 'Who owes me money?' },
  ];

  return (
    <div className="flex flex-col items-center justify-center py-6 px-4">
      {/* Toast notification */}
      {successToast && (
        <div className="fixed top-16 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-[#21A568] text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 font-semibold text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successToast}</span>
          </div>
        </div>
      )}

      {/* Spoken Query Answer Card */}
      {queryAnswer && (
        <div className="w-full max-w-md bg-white rounded-2xl p-4 shadow-sm border border-[#7541D8]/20 mb-6 animate-in zoom-in-95 duration-200">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-[#7541D8] font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Assistant Answer</span>
            </div>
            <button
              onClick={() => speakResponse(queryAnswer.spokenText)}
              className="p-1.5 text-[#7541D8] hover:bg-[#F3F0FA] rounded-lg transition-colors"
              title="Replay spoken response"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#211D2B] leading-relaxed">
            {queryAnswer.spokenText}
          </p>
          <div className="mt-2.5 pt-2 border-t border-[#F0EDF7] text-xs text-[#787386]">
            {queryAnswer.displayText}
          </div>
        </div>
      )}

      {/* Prompt guide */}
      <div className="text-center mb-6">
        <h2 className="text-base sm:text-lg font-bold text-[#211D2B]">
          {status === 'listening'
            ? t.listening
            : status === 'processing'
            ? t.processing
            : t.whatWouldYouLike}
        </h2>
        <p className="text-xs text-[#787386] mt-1 max-w-xs mx-auto">
          {t.helpHint}
        </p>
      </div>

      {/* Main Microphone Button */}
      <div className="relative flex items-center justify-center my-2">
        {/* Animated listening wave rings */}
        {status === 'listening' && (
          <>
            <div className="absolute w-36 h-36 rounded-full bg-[#7541D8]/15 animate-ping" />
            <div className="absolute w-28 h-28 rounded-full bg-[#7541D8]/25 animate-pulse" />
          </>
        )}

        <button
          onClick={status === 'listening' ? handleStopListening : handleStartListening}
          disabled={status === 'processing'}
          className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-xl active:scale-95 ${
            status === 'listening'
              ? 'bg-[#E45B5B] text-white ring-8 ring-[#E45B5B]/20 scale-105'
              : status === 'processing'
              ? 'bg-[#7541D8]/70 text-white cursor-wait'
              : 'bg-gradient-to-tr from-[#5830A7] via-[#7541D8] to-[#9264E6] text-white hover:shadow-2xl hover:scale-102 ring-8 ring-[#7541D8]/15'
          }`}
          aria-label={status === 'listening' ? t.stopListening : t.tapToSpeak}
        >
          {status === 'listening' ? (
            <>
              <MicOff className="w-9 h-9 stroke-[2.2] animate-bounce" />
              <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">
                {t.stopListening}
              </span>
            </>
          ) : status === 'processing' ? (
            <>
              <RefreshCw className="w-8 h-8 stroke-[2.2] animate-spin" />
              <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">
                Thinking...
              </span>
            </>
          ) : (
            <>
              <Mic className="w-10 h-10 stroke-[2.2]" />
              <span className="text-[10px] font-bold mt-1 tracking-tight">
                {t.tapToSpeak}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Last recognized transcript preview */}
      {transcript && (
        <div className="mt-4 px-4 py-2 bg-white rounded-xl border border-[#E9E5F5] text-xs text-[#211D2B] max-w-sm text-center shadow-xs">
          <span className="font-semibold text-[#787386]">Heard: </span>&ldquo;{transcript}&rdquo;
        </div>
      )}

      {/* Error message / Clarification prompt */}
      {errorMessage && (
        <div className="mt-4 flex items-center gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 max-w-md animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Demo commands pills (crucial for hackathon judges with no mic or quick testing!) */}
      <div className="w-full max-w-md mt-6">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-bold text-[#787386] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#7541D8]" />
            {t.tryDemoCommand}
          </span>
          <span className="text-[10px] font-semibold text-[#7541D8] bg-[#F3F0FA] px-2 py-0.5 rounded-md">
            Click to run
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {demoCommands.map((cmd, i) => (
            <button
              key={i}
              onClick={() => handleDemoCommand(cmd.text)}
              className="whitespace-nowrap px-3 py-1.5 bg-white border border-[#E4DEF2] hover:border-[#7541D8] text-xs font-medium text-[#211D2B] rounded-xl hover:bg-[#F8F7FC] transition-all shadow-2xs active:scale-95 shrink-0"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>

      {/* Manual text input fallback */}
      <form
        onSubmit={handleManualSubmit}
        className="w-full max-w-md mt-4 flex items-center gap-2"
      >
        <input
          type="text"
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Or type here: e.g. Today 500 sales..."
          className="flex-1 bg-white border border-[#D5CFE8] rounded-xl px-3.5 py-2.5 text-xs text-[#211D2B] placeholder:text-[#9A95A6] focus:outline-hidden focus:border-[#7541D8] shadow-2xs"
        />
        <button
          type="submit"
          disabled={!manualText.trim() || status === 'processing'}
          className="w-10 h-10 rounded-xl bg-[#7541D8] text-white flex items-center justify-center hover:bg-[#5830A7] disabled:opacity-50 transition-colors shadow-xs"
          title="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Confirmation Modal */}
      <ConfirmationModal
        proposals={pendingProposals}
        language={business.language}
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onSuccess={() => {
          onRefreshData();
          setSuccessToast(t.savedSuccess);
          setTimeout(() => setSuccessToast(null), 3500);
        }}
      />
    </div>
  );
}
