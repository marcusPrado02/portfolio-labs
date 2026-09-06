/**
 * Contract 2 — the stream protocol.
 *
 * Transport is SSE (`text/event-stream`); never WebSocket unless a demo genuinely needs
 * a bidirectional channel.
 *
 * The exact same JSON shape is used for the recorded `.jsonl` traces, so live and replay
 * share one parser instead of two. That redundancy is deliberate: over SSE the event name
 * already travels in the `event:` field, but a `.jsonl` line has nowhere else to put it.
 */

/** Fields carried by every event, regardless of type. */
export interface Envelope {
    /**
     * Monotonically increasing. A jump means events were lost — after a reconnect, or
     * because the server dropped a slow client. The next `snapshot` resynchronizes.
     */
    seq: number;
    /**
     * Epoch milliseconds. Replay uses the DIFFERENCE between consecutive events to honor
     * the original pacing, so the absolute value never matters.
     */
    t: number;
}

/**
 * `snapshot` arrives on connect and replaces the whole state — a viewer joining mid-stream
 * depends on it. `delta` is incremental. `error` is a fault reported by the backend.
 *
 * The backend must also emit `id:` on every SSE event. The browser echoes it back as the
 * `Last-Event-ID` header on reconnect, which buys resumption for free.
 */
export type StreamEvent<TSnapshot, TDelta> =
    | (Envelope & { type: 'snapshot'; snapshot: TSnapshot })
    | (Envelope & { type: 'delta'; delta: TDelta })
    | (Envelope & { type: 'error'; error: string });

/**
 * Fold one delta into the current state. Each renderer supplies its own.
 *
 * Must be pure and idempotent: `Last-Event-ID` makes the backend re-send events after a
 * reconnect, so applying the same delta twice has to be harmless.
 *
 * Returning the SAME reference when nothing changed lets React skip the re-render.
 */
export type Reducer<TSnapshot, TDelta> = (
    snapshot: TSnapshot,
    delta: TDelta
) => TSnapshot;
