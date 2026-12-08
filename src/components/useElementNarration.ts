import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChemicalElement } from '../data/elements';
import type { NarrationRequest, NarrationResponse } from '../data/narrationEngineTypes';

const recordings = import.meta.glob<string>('../assets/narration/*.mp3', { eager: true, query: '?url', import: 'default' });
const preferenceKey = 'atom-narration';

type AudioPhrase = Extract<NarrationResponse, { type: 'audio' }>;
interface Playback {
  id: number;
  symbol: string;
  intro: HTMLAudioElement;
  introFinished: boolean;
  source?: AudioBufferSourceNode;
  next?: AudioPhrase;
  failed: boolean;
}

export function useElementNarration() {
  const active = useRef<Playback | null>(null);
  const worker = useRef<Worker | null>(null);
  const context = useRef<AudioContext | null>(null);
  const nextId = useRef(0);
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preferenceKey) !== 'off';
    } catch {
      return true;
    }
  });
  const [failed, setFailed] = useState(false);
  const [preparing, setPreparing] = useState(false);

  const releaseAudio = useCallback(() => {
    const playback = active.current;
    active.current = null;
    if (!playback) return;

    playback.intro.onended = null;
    playback.intro.onerror = null;
    playback.intro.pause();
    if (playback.source) {
      playback.source.onended = null;
      playback.source.stop();
    }
    worker.current?.postMessage({ type: 'cancel', id: playback.id } satisfies NarrationRequest);
  }, []);

  useEffect(() => () => {
    releaseAudio();
    worker.current?.terminate();
    worker.current = null;
    void context.current?.close();
    context.current = null;
  }, [releaseAudio]);

  function stop() {
    releaseAudio();
    setFailed(false);
    setPreparing(false);
  }

  function fail(playback: Playback) {
    if (active.current !== playback) return;
    playback.failed = true;
    setPreparing(false);
    setFailed(true);
  }

  function requestPhrase(playback: Playback, index: number) {
    worker.current?.postMessage({
      type: 'render', id: playback.id, symbol: playback.symbol, index,
    } satisfies NarrationRequest);
  }

  function playPhrase(playback: Playback) {
    if (active.current !== playback || playback.failed || !playback.introFinished || playback.source) return;
    const phrase = playback.next;
    if (!phrase) {
      setPreparing(true);
      return;
    }
    const audioContext = context.current;
    if (!audioContext) {
      fail(playback);
      return;
    }

    playback.next = undefined;
    setPreparing(false);
    const pauseLength = Math.round(phrase.sampleRate * 0.18);
    const buffer = audioContext.createBuffer(1, phrase.samples.length + pauseLength, phrase.sampleRate);
    buffer.getChannelData(0).set(phrase.samples);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start();
    playback.source = source;
    source.onended = () => {
      if (active.current !== playback) return;
      playback.source = undefined;
      if (phrase.last) stop();
      else playPhrase(playback);
    };
    if (!phrase.last) requestPhrase(playback, phrase.index + 1);
  }

  function getWorker() {
    if (worker.current) return worker.current;
    const instance = new Worker(new URL('../data/narration.worker.ts', import.meta.url), { type: 'module' });
    instance.onmessage = ({ data }: MessageEvent<NarrationResponse>) => {
      const playback = active.current;
      if (!playback || playback.id !== data.id || playback.failed) return;
      if (data.type === 'error') {
        fail(playback);
        return;
      }
      playback.next = data;
      playPhrase(playback);
    };
    instance.onerror = () => {
      instance.terminate();
      if (worker.current === instance) worker.current = null;
      if (active.current) fail(active.current);
    };
    worker.current = instance;
    return instance;
  }

  function play(element: ChemicalElement, shouldPlay = enabled) {
    stop();
    if (!shouldPlay) return;
    const recording = recordings[`../assets/narration/${element.symbol}.mp3`];
    if (!recording) {
      setFailed(true);
      return;
    }

    const intro = new Audio(recording);
    const playback: Playback = {
      id: ++nextId.current, symbol: element.symbol, intro, introFinished: false, failed: false,
    };
    active.current = playback;
    const afterIntro = () => {
      playback.introFinished = true;
      playPhrase(playback);
    };
    intro.onended = afterIntro;
    intro.onerror = afterIntro;
    try {
      context.current ??= new AudioContext();
      void context.current.resume().catch(() => fail(playback));
      getWorker();
      requestPhrase(playback, 0);
    } catch {
      fail(playback);
    }
    void intro.play().catch(afterIntro);
  }

  function toggle(element?: ChemicalElement) {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(preferenceKey, next ? 'on' : 'off');
    } catch {
      // Playback still works when persistent browser storage is unavailable.
    }
    if (element) play(element, next);
    else stop();
  }

  return { play, stop, enabled, failed, preparing, toggle };
}
