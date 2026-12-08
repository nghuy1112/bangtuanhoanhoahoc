export type NarrationRequest =
  | { type: 'render'; id: number; symbol: string; index: number }
  | { type: 'cancel'; id: number };

export type NarrationResponse =
  | { type: 'audio'; id: number; index: number; samples: Float32Array; sampleRate: number; last: boolean }
  | { type: 'error'; id: number };
