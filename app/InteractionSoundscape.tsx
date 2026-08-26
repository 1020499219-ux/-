"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

type SoundKind = "click" | "step" | "slide" | "scroll" | "warp" | "enable" | "disable";
type SoundEvent = CustomEvent<{ kind?: SoundKind; intensity?: number }>;
type Pulse = { id: number; x: number; y: number };

const SOUND_EVENT = "portfolio:sound";
const MUTED_KEY = "portfolio-sound-muted";

export default function InteractionSoundscape() {
  const contextRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const variationRef = useRef(0);
  const mutedRef = useRef(false);
  const pulseIdRef = useRef(0);
  const pulseTimersRef = useRef<number[]>([]);
  const lastScrollSoundRef = useRef(0);
  const [muted, setMuted] = useState(false);
  const [pulses, setPulses] = useState<Pulse[]>([]);

  const getContext = useCallback((allowMuted = false) => {
    if ((mutedRef.current && !allowMuted) || document.hidden) return null;
    if (!contextRef.current) {
      contextRef.current = new AudioContext();
      noiseBufferRef.current = null;
    }
    if (contextRef.current.state === "suspended") void contextRef.current.resume();
    return contextRef.current;
  }, []);

  const playOscillator = useCallback((
    context: AudioContext,
    frequency: number,
    endFrequency: number,
    duration: number,
    volume: number,
    type: OscillatorType,
    delay = 0,
  ) => {
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(4200, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }, []);

  const playNoise = useCallback((
    context: AudioContext,
    duration: number,
    volume: number,
    startFrequency: number,
    endFrequency: number,
  ) => {
    if (!noiseBufferRef.current) {
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.16), context.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let index = 0; index < channel.length; index += 1) {
        channel[index] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;
    }

    const start = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBufferRef.current;
    filter.type = "bandpass";
    filter.Q.setValueAtTime(0.72, start);
    filter.frequency.setValueAtTime(startFrequency, start);
    filter.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start(start);
    source.stop(start + duration + 0.02);
  }, []);

  const playSound = useCallback((kind: SoundKind, intensity = 1, allowMuted = false) => {
    const context = getContext(allowMuted);
    if (!context) return;
    const strength = Math.min(1, Math.max(0.35, intensity));
    const variation = (variationRef.current++ % 4) * 18;

    if (kind === "click") {
      playOscillator(context, 500 + variation, 165, 0.07, 0.062 * strength, "triangle");
      playOscillator(context, 1320 + variation * 3, 720, 0.038, 0.025 * strength, "square", 0.006);
      return;
    }
    if (kind === "step") {
      playOscillator(context, 330 + variation, 610 + variation, 0.06, 0.044 * strength, "triangle");
      playOscillator(context, 470 + variation, 840 + variation, 0.055, 0.031 * strength, "square", 0.036);
      return;
    }
    if (kind === "slide") {
      playOscillator(context, 190 + variation, 310 + variation, 0.11, 0.038 * strength, "sine");
      playNoise(context, 0.105, 0.022 * strength, 520, 1650);
      return;
    }
    if (kind === "scroll") {
      playOscillator(context, 175 + variation * 0.5, 120, 0.045, 0.019 * strength, "sine");
      return;
    }
    if (kind === "warp") {
      playOscillator(context, 165, 255, 0.16, 0.042 * strength, "sine");
      playOscillator(context, 520, 315, 0.14, 0.028 * strength, "triangle", 0.018);
      playNoise(context, 0.14, 0.018 * strength, 380, 980);
      return;
    }
    if (kind === "disable") {
      playOscillator(context, 440, 165, 0.12, 0.04, "triangle");
      return;
    }

    playOscillator(context, 280, 430, 0.085, 0.045, "sine");
    playOscillator(context, 430, 690, 0.1, 0.036, "sine", 0.05);
    playOscillator(context, 650, 920, 0.11, 0.025, "triangle", 0.1);
  }, [getContext, playNoise, playOscillator]);

  const addPulse = useCallback((x: number, y: number) => {
    const id = pulseIdRef.current++;
    setPulses((current) => [...current.slice(-4), { id, x, y }]);
    const timer = window.setTimeout(() => {
      setPulses((current) => current.filter((pulse) => pulse.id !== id));
    }, 620);
    pulseTimersRef.current.push(timer);
  }, []);

  useEffect(() => {
    const storedMuted = window.localStorage.getItem(MUTED_KEY) === "1";
    mutedRef.current = storedMuted;
    setMuted(storedMuted);

    const interactiveSelector = "a,button,[role='button'],[role='option']";
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (event.button !== 0) return;
      const target = event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
      if (!target || target.hasAttribute("data-sound-control")) return;
      playSound("click");
      addPulse(event.clientX, event.clientY);
    };
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
      if (!target || target.hasAttribute("data-sound-control")) return;
      const bounds = target.getBoundingClientRect();
      playSound("click");
      addPulse(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
    };
    const handleSoundEvent = (event: Event) => {
      const detail = (event as SoundEvent).detail;
      if (detail?.kind) playSound(detail.kind, detail.intensity);
    };
    const handleWheel = (event: WheelEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest(".project-detail-page") || Math.abs(event.deltaY) < 4) return;
      const now = performance.now();
      if (now - lastScrollSoundRef.current < 135) return;
      lastScrollSoundRef.current = now;
      playSound("scroll", Math.min(1, Math.abs(event.deltaY) / 80));
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("keydown", handleKeyboard);
    window.addEventListener(SOUND_EVENT, handleSoundEvent);
    window.addEventListener("wheel", handleWheel, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyboard);
      window.removeEventListener(SOUND_EVENT, handleSoundEvent);
      window.removeEventListener("wheel", handleWheel);
      pulseTimersRef.current.forEach(window.clearTimeout);
      void contextRef.current?.close();
      contextRef.current = null;
      noiseBufferRef.current = null;
    };
  }, [addPulse, playSound]);

  const toggleSound = () => {
    const nextMuted = !muted;
    if (nextMuted) playSound("disable", 1, true);
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    window.localStorage.setItem(MUTED_KEY, nextMuted ? "1" : "0");
    if (!nextMuted) window.setTimeout(() => playSound("enable", 1, true), 0);
  };

  return (
    <>
      <div className="interaction-feedback-layer" aria-hidden="true">
        {pulses.map((pulse) => (
          <span
            className="interaction-pulse"
            key={pulse.id}
            style={{ "--pulse-x": `${pulse.x}px`, "--pulse-y": `${pulse.y}px` } as CSSProperties}
          />
        ))}
      </div>
      <button
        className={`sound-toggle${muted ? " is-muted" : ""}`}
        type="button"
        data-sound-control
        aria-label={muted ? "开启交互音效" : "关闭交互音效"}
        aria-pressed={!muted}
        onClick={toggleSound}
      >
        <span className="sound-toggle-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </>
  );
}
