'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceState } from '@/types';

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

export function useVoice() {
  const [state, setState] = useState<VoiceState>({
    isListening: false,
    transcript: '',
    finalTranscript: '',
    error: null,
  });
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const wantListeningRef = useRef(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const clearRestartTimer = () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const stopListening = useCallback(() => {
    wantListeningRef.current = false;
    clearRestartTimer();
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onresult = null;
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setState((prev) => ({ ...prev, isListening: false, transcript: '' }));
  }, []);

  const startListening = useCallback((opts?: { restart?: boolean }) => {
    if (!isSupported) {
      setState((prev) => ({
        ...prev,
        error: 'Speech recognition is not supported in this browser. Try Chrome or Edge.',
      }));
      return;
    }

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    // Restart cleanly if already running
    if (recognitionRef.current) {
      wantListeningRef.current = false;
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    wantListeningRef.current = true;
    clearRestartTimer();

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: interim,
        // Replace with newest final chunk so callers can react per utterance
        finalTranscript: final ? final.trim() : prev.finalTranscript,
        error: null,
      }));
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      // Browser fires 'no-speech' / 'aborted' often during continuous dictation
      if (event.error === 'aborted' || event.error === 'no-speech') {
        return;
      }
      if (event.error === 'not-allowed') {
        wantListeningRef.current = false;
        setState((prev) => ({
          ...prev,
          error: 'Microphone permission denied. Allow mic access and try again.',
          isListening: false,
        }));
        return;
      }
      setState((prev) => ({
        ...prev,
        error: `Speech recognition error: ${event.error}`,
      }));
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (!wantListeningRef.current) {
        setState((prev) => ({ ...prev, isListening: false }));
        return;
      }
      // Chrome stops after pauses — auto-restart for continuous dictation
      restartTimerRef.current = setTimeout(() => {
        if (!wantListeningRef.current) return;
        try {
          startListening({ restart: true });
        } catch {
          setState((prev) => ({ ...prev, isListening: false }));
        }
      }, 180);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setState((prev) => ({
        ...prev,
        isListening: true,
        error: null,
        transcript: '',
        finalTranscript: opts?.restart ? prev.finalTranscript : '',
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isListening: false,
        error: err instanceof Error ? err.message : 'Could not start microphone.',
      }));
    }
  }, [isSupported]);

  const resetTranscript = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: '',
      finalTranscript: '',
    }));
  }, []);

  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      clearRestartTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    ...state,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
}
