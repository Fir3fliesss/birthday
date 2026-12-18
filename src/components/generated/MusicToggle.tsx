import { useEffect, useRef, useState } from "react";
import { FaMusic, FaPause } from "react-icons/fa";

const MELODY = [
  523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 783.99,
  880, 1046.5,
];

type AudioContextConstructor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | undefined {
  if (typeof window === "undefined") return undefined;
  const legacy = window as Window & {
    webkitAudioContext?: AudioContextConstructor;
  };
  return window.AudioContext ?? legacy.webkitAudioContext;
}

export function MusicToggle() {
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    setSupported(Boolean(getAudioContextConstructor()));
  }, []);

  useEffect(() => {
    if (!playing) return;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        setPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      contextRef.current?.close().catch(() => undefined);
      contextRef.current = null;
    };
  }, []);

  const playNote = (context: AudioContext, frequency: number) => {
    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
    gain.connect(context.destination);

    const bell = context.createOscillator();
    bell.type = "triangle";
    bell.frequency.value = frequency;
    bell.connect(gain);
    bell.start(now);
    bell.stop(now + 1.8);

    const shimmer = context.createOscillator();
    shimmer.type = "sine";
    shimmer.frequency.value = frequency * 2;
    shimmer.connect(gain);
    shimmer.start(now);
    shimmer.stop(now + 1.8);
  };

  const start = async () => {
    const AudioCtor = getAudioContextConstructor();
    if (!AudioCtor) return;
    const context = contextRef.current ?? new AudioCtor();
    contextRef.current = context;
    if (context.state === "suspended") {
      await context.resume();
    }
    const tick = () => {
      const contextNow = contextRef.current;
      if (!contextNow) return;
      const note = MELODY[stepRef.current % MELODY.length] ?? 523.25;
      stepRef.current += 1;
      playNote(contextNow, note);
    };
    tick();
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(tick, 720);
    setPlaying(true);
  };

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    contextRef.current?.suspend().catch(() => undefined);
    setPlaying(false);
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (playing) {
          stop();
        } else {
          void start();
        }
      }}
      aria-pressed={playing}
      aria-label={playing ? "Pause background music" : "Play background music"}
      title={playing ? "Pause background music" : "Play background music"}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose/30 bg-parchment/80 text-wine transition-colors hover:bg-petal/50 active:scale-[0.96]"
    >
      {playing ? (
        <FaPause aria-hidden="true" className="h-3 w-3" />
      ) : (
        <FaMusic aria-hidden="true" className="h-3.5 w-3.5" />
      )}
    </button>
  );
}