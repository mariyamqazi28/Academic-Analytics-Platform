import { useCallback, useEffect, useRef, useState } from "react";

// Web Speech API interface definitions
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const SpeechRecognition =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

// Convert LaTeX expressions to speakable plain text
function latexToSpeech(t: string): string {
  return t
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1 over $2")
    .replace(/\^\{?(-?\w+)\}?/g, " to the power $1 ")
    .replace(/_\{?(\w+)\}?/g, " $1 ")
    .replace(/\\times|\\cdot/g, " times ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}\\]/g, " ")
    .replace(/\s{2,}/g, " ");
}

// Clean markdown, symbols, and code blocks for smooth natural speech
export function cleanForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " code block. ")
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, m) => latexToSpeech(m))
    .replace(/\$([^$]+)\$/g, (_, m) => latexToSpeech(m))
    .replace(/[*_#`>~|]/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

interface UseVoiceProps {
  onResult?: (transcript: string) => void;
}

export function useVoice({ onResult }: UseVoiceProps = {}) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [listening, setListening] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");
  const recRef = useRef<any>(null);
  const fullTextRef = useRef<string>("");
  const baseOffsetRef = useRef<number>(0);
  const charOffsetRef = useRef<number>(0);
  const manualPauseRef = useRef<boolean>(false);
  const mutedRef = useRef<boolean>(false);
  const silentTimerRef = useRef<number | null>(null);

  const supported = {
    tts: typeof window !== "undefined" && "speechSynthesis" in window,
    stt: Boolean(SpeechRecognition),
  };

  const clearSilentTimer = useCallback(() => {
    if (silentTimerRef.current !== null) {
      window.clearInterval(silentTimerRef.current);
      silentTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!supported.tts) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length && !voiceName) {
        const enVoice = list.find((v) => v.lang.startsWith("en")) || list[0];
        if (enVoice) setVoiceName(enVoice.name);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [supported.tts, voiceName]);

  // Advances reading offset silently in the background when Voice is turned Off
  const startSilentReading = useCallback(
    (cleanText: string, offset: number) => {
      clearSilentTimer();
      const safeOffset = Math.max(0, Math.min(offset, cleanText.length));
      if (safeOffset >= cleanText.length) {
        setSpeaking(false);
        setPaused(false);
        fullTextRef.current = "";
        baseOffsetRef.current = 0;
        charOffsetRef.current = 0;
        return;
      }

      baseOffsetRef.current = safeOffset;
      charOffsetRef.current = safeOffset;
      setSpeaking(true);
      setPaused(false);

      // ~16 chars/sec matches natural rate=1 speech cadence (~190 wpm)
      silentTimerRef.current = window.setInterval(() => {
        charOffsetRef.current = Math.min(fullTextRef.current.length, charOffsetRef.current + 4);
        if (charOffsetRef.current >= fullTextRef.current.length) {
          clearSilentTimer();
          setSpeaking(false);
          setPaused(false);
          fullTextRef.current = "";
          baseOffsetRef.current = 0;
          charOffsetRef.current = 0;
        }
      }, 250);
    },
    [clearSilentTimer]
  );

  const speakFromOffset = useCallback(
    (cleanText: string, offset: number) => {
      if (!cleanText || typeof window === "undefined") return;
      clearSilentTimer();

      if (mutedRef.current || !supported.tts) {
        startSilentReading(cleanText, offset);
        return;
      }

      const safeOffset = Math.max(0, Math.min(offset, cleanText.length));
      const slice = cleanText.slice(safeOffset).trimStart();
      if (!slice) {
        setSpeaking(false);
        setPaused(false);
        fullTextRef.current = "";
        baseOffsetRef.current = 0;
        charOffsetRef.current = 0;
        return;
      }

      manualPauseRef.current = false;
      window.speechSynthesis.cancel();
      const adjustedOffset = cleanText.length - slice.length;
      baseOffsetRef.current = adjustedOffset;
      charOffsetRef.current = adjustedOffset;

      const utterance = new SpeechSynthesisUtterance(slice);
      const v = voices.find((x) => x.name === voiceName);
      if (v) {
        utterance.voice = v;
        utterance.lang = v.lang;
      }
      utterance.rate = 1;
      utterance.onstart = () => {
        setSpeaking(true);
        setPaused(false);
      };
      utterance.onboundary = (e: SpeechSynthesisEvent) => {
        if (typeof e.charIndex === "number") {
          charOffsetRef.current = baseOffsetRef.current + e.charIndex;
        }
      };
      utterance.onend = () => {
        if (!manualPauseRef.current) {
          setSpeaking(false);
          setPaused(false);
          fullTextRef.current = "";
          baseOffsetRef.current = 0;
          charOffsetRef.current = 0;
        }
      };
      utterance.onerror = () => {
        if (!manualPauseRef.current) {
          setSpeaking(false);
          setPaused(false);
        }
      };
      window.speechSynthesis.speak(utterance);
    },
    [supported.tts, voices, voiceName, clearSilentTimer, startSilentReading]
  );

  const stopSpeaking = useCallback(() => {
    clearSilentTimer();
    manualPauseRef.current = false;
    fullTextRef.current = "";
    baseOffsetRef.current = 0;
    charOffsetRef.current = 0;
    if (supported.tts && typeof window !== "undefined") {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setPaused(false);
  }, [supported.tts, clearSilentTimer]);

  const pauseSpeaking = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!fullTextRef.current && !speaking) return;
    clearSilentTimer();
    manualPauseRef.current = true;
    if (supported.tts && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
    setSpeaking(false);
    setPaused(true);
  }, [supported.tts, speaking, clearSilentTimer]);

  const resumeSpeaking = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!fullTextRef.current && !window.speechSynthesis.paused) return;

    manualPauseRef.current = false;
    if (mutedRef.current || !supported.tts) {
      startSilentReading(fullTextRef.current, charOffsetRef.current);
      return;
    }

    if (window.speechSynthesis.paused && window.speechSynthesis.speaking) {
      window.speechSynthesis.resume();
      setPaused(false);
      setSpeaking(true);
      setTimeout(() => {
        if (!manualPauseRef.current && !mutedRef.current && !window.speechSynthesis.speaking && fullTextRef.current) {
          speakFromOffset(fullTextRef.current, charOffsetRef.current);
        }
      }, 180);
    } else if (fullTextRef.current) {
      speakFromOffset(fullTextRef.current, charOffsetRef.current);
    }
  }, [supported.tts, speakFromOffset, startSilentReading]);

  // Mute/unmute audio ONLY without stopping or pausing reading progress
  const setMuted = useCallback(
    (nextMuted: boolean) => {
      mutedRef.current = nextMuted;
      if (typeof window === "undefined") return;

      if (nextMuted) {
        // Silence audio while continuing reading progress silently in the background
        if (supported.tts) {
          manualPauseRef.current = true;
          window.speechSynthesis.cancel();
        }
        if (speaking && fullTextRef.current) {
          startSilentReading(fullTextRef.current, charOffsetRef.current);
        }
      } else {
        // Unmuting: if currently reading silently in the background, speak aloud from current position
        clearSilentTimer();
        if (speaking && fullTextRef.current) {
          speakFromOffset(fullTextRef.current, charOffsetRef.current);
        }
      }
    },
    [supported.tts, speaking, startSilentReading, clearSilentTimer, speakFromOffset]
  );

  const speak = useCallback(
    (text: string, isAudioEnabled?: boolean) => {
      if (!text || typeof window === "undefined") return;
      if (typeof isAudioEnabled === "boolean") {
        mutedRef.current = !isAudioEnabled;
      }
      const clean = cleanForSpeech(text);
      if (!clean) return;
      fullTextRef.current = clean;
      speakFromOffset(clean, 0);
    },
    [speakFromOffset]
  );

  const startListening = useCallback(() => {
    if (!SpeechRecognition) return;
    stopSpeaking(); // don't pick up assistant's own voice
    try {
      const rec = new SpeechRecognition();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        if (onResult && transcript) {
          onResult(transcript);
        }
      };
      recRef.current = rec;
      rec.start();
    } catch (err) {
      console.warn("Speech recognition error:", err);
      setListening(false);
    }
  }, [onResult, stopSpeaking]);

  const stopListening = useCallback(() => {
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch (err) {}
    }
    setListening(false);
  }, []);

  useEffect(() => {
    return () => {
      clearSilentTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearSilentTimer]);

  return {
    supported,
    speaking,
    paused,
    listening,
    voices,
    voiceName,
    setVoiceName,
    speak,
    pauseSpeaking,
    resumeSpeaking,
    setMuted,
    stopSpeaking,
    startListening,
    stopListening,
  };
}
