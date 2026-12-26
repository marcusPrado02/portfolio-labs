/**
 * State and vocabulary for the `gauge` renderer — 13 demos of the catalog.
 *
 * Same rule as graph.ts: nothing in this file names a domain. No `open`, no `revoked`,
 * no `tokens`. Those are strings the backend sends and the manifest translates.
 */
import type { StateSpec, StatusToken } from './graph';

/**
 * A finite-state machine instance — one circuit breaker, one API key, one subscription.
 * A demo may stream many (137 has one per key).
 */
export interface Machine {
    id: string;
    label: string;
    /** Free-form DOMAIN state, looked up in {@link GaugeView.states}. */
    state: string;
    /** Epoch milliseconds when `state` was entered. Drives the "for 12s" label. */
    since: number;
    /** Domain fields for the detail panel. See {@link GaugeView.metadata}. */
    metadata?: Record<string, string | number>;
}

/** A bounded numeric reading — failure rate, tokens left, days to expiry. */
export interface Meter {
    id: string;
    label: string;
    /**
     * Presentation key into {@link GaugeView.meters}. Many meters share one kind:
     * 048 streams one meter per domain, all of kind `"days"`, and the manifest
     * cannot know the domain names in advance.
     */
    kind: string;
    value: number;
    min: number;
    max: number;
}

/** The complete gauge state. This is the payload of a `snapshot`. */
export interface GaugeState {
    machines: Machine[];
    meters: Meter[];
}

/**
 * Every change in any of the 13 gauge demos fits in these operations. They mirror
 * graph.ts on purpose: `*_add` and `*_update` carry the WHOLE object, so there are
 * no merge semantics and re-applying a delta is harmless.
 *
 * If a new gauge demo ever needs a seventh operation, the model broke.
 */
export type GaugeDelta =
    | { type: 'machine_add'; machine: Machine }
    | { type: 'machine_update'; machine: Machine }
    | { type: 'machine_remove'; id: string }
    | { type: 'meter_add'; meter: Meter }
    | { type: 'meter_update'; meter: Meter }
    | { type: 'meter_remove'; id: string };

/** How one meter kind is presented. Declared in the manifest, never in code. */
export interface MeterSpec {
    /** Suffix shown after the value: "%", "s", "days". */
    unit?: string;
    /**
     * The token is the one of the LARGEST `at` that is <= value. One rule covers both
     * directions: rising-is-bad `[{at:0,ok},{at:50,danger}]` and falling-is-bad
     * `[{at:0,danger},{at:30,ok}]`. Below every `at`, the meter is `neutral`.
     */
    thresholds?: { at: number; token: StatusToken }[];
}

/** `manifest.view` for any project whose renderer is `gauge`. */
export interface GaugeView {
    /** Keyed by {@link Machine.state}. Also generates the legend. */
    states: Record<string, StateSpec>;
    /** Edges of the state diagram drawn next to each machine; current state is highlighted. */
    transitions?: { from: string; to: string; label?: string }[];
    /** Keyed by {@link Meter.kind}. */
    meters?: Record<string, MeterSpec>;
    /** Which {@link Machine.metadata} keys to surface, and under what label. */
    metadata?: { key: string; label: string }[];
}
