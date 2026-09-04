export interface Envelope {
    seq: number;
    t: number;
}

export type StreamEvent<TSnapshot,TDelta> = 
    | (Envelope & { type: 'snapshot'; snapshot: TSnapshot })
    | (Envelope & { type: 'delta'; delta: TDelta })
    | (Envelope & { type: 'error'; error: string });


export type Reducer<TSnapshot,TDelta> = (
    snapshot: TSnapshot, 
    delta: TDelta
) => TSnapshot;