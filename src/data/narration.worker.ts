/// <reference lib="webworker" />
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm';
import wasmBinary from '../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url';
import wasmModule from '../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url';
import modelUrl from '../assets/narration-engine/vi_VN-vais1000-medium.onnx?url';
import profilesUrl from '../assets/narration-engine/profiles.json?url';
import type { NarrationRequest, NarrationResponse } from './narrationEngineTypes';

type RenderRequest = Extract<NarrationRequest, { type: 'render' }>;
interface Profiles {
  sampleRate: number;
  scales: [number, number, number];
  elements: Record<string, number[][]>;
}

env.wasm.numThreads = crossOriginIsolated ? Math.min(2, navigator.hardwareConcurrency || 1) : 1;
env.wasm.wasmPaths = { wasm: wasmBinary, mjs: wasmModule };

const worker = self as unknown as DedicatedWorkerGlobalScope;
let session: Promise<[InferenceSession, Profiles]> | undefined;
let pending: RenderRequest | undefined;
let currentId: number | undefined;
let rendering = false;

function reply(message: NarrationResponse, transfer: Transferable[] = []) {
  worker.postMessage(message, transfer);
}

function loadSession() {
  session ??= Promise.all([
    InferenceSession.create(modelUrl, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }),
    fetch(profilesUrl).then(async (response) => {
      if (!response.ok) throw new Error('Narration profiles unavailable');
      return await response.json() as Profiles;
    }),
  ]).catch((error: unknown) => {
    session = undefined;
    throw error;
  });
  return session;
}

async function renderPending() {
  if (rendering) return;
  rendering = true;
  try {
    while (pending) {
      const job: RenderRequest = pending;
      pending = undefined;
      try {
        const [model, profiles] = await loadSession();
        if (job.id !== currentId) continue;
        const phrases = profiles.elements[job.symbol];
        const ids = phrases?.[job.index];
        if (!ids?.length) throw new Error('Narration phrase unavailable');
        const input = {
          input: new Tensor('int64', BigInt64Array.from(ids, (value) => BigInt(value)), [1, ids.length]),
          input_lengths: new Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
          scales: new Tensor('float32', Float32Array.from(profiles.scales), [3]),
        };
        const output = await model.run(input);
        try {
          if (job.id !== currentId) continue;
          const raw = output[model.outputNames[0]].data;
          if (!(raw instanceof Float32Array) || !raw.length) throw new Error('Invalid narration model output');
          const samples = new Float32Array(raw.length);
          let peak = 0;
          let power = 0;
          for (const sample of raw) {
            peak = Math.max(peak, Math.abs(sample));
            power += sample * sample;
          }
          if (!Number.isFinite(peak) || peak === 0) throw new Error('Silent narration model output');
          const gain = Math.min(0.8 / peak, 0.13 / Math.sqrt(power / raw.length), 3);
          for (let index = 0; index < raw.length; index++) samples[index] = raw[index] * gain;
          reply({
            type: 'audio', id: job.id, index: job.index, samples,
            sampleRate: profiles.sampleRate, last: job.index + 1 === phrases.length,
          }, [samples.buffer]);
        } finally {
          Object.values(output).forEach((tensor) => tensor.dispose());
          Object.values(input).forEach((tensor) => tensor.dispose());
        }
      } catch {
        if (job.id === currentId) reply({ type: 'error', id: job.id });
      }
    }
  } finally {
    rendering = false;
  }
}

worker.onmessage = ({ data }: MessageEvent<NarrationRequest>) => {
  if (data.type === 'cancel') {
    if (data.id === currentId) {
      currentId = undefined;
      pending = undefined;
    }
    return;
  }
  currentId = data.id;
  pending = data;
  void renderPending();
};
