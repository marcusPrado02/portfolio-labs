/**
 * Contract 1 — the project manifest.
 *
 * Manifests live in `public/projects.json` and are the ONLY thing a new demo adds.
 * A project is data, never code: if adding a demo requires editing the shell, the
 * design has leaked and must be fixed before going further.
 */

/**
 * The fifteen shapes of state that the whole 305-project catalog collapses into.
 *
 * A renderer is chosen by the SHAPE OF THE STATE, not by the problem domain — which
 * is why Raft, gossip and blockchain all render as `graph`.
 */
export type RendererKey =
    | 'graph'
    | 'table'
    | 'pipeline'
    | 'timeline'
    | 'gauge'
    | 'grid'
    | 'tree'
    | 'timeseries'
    | 'diff'
    | 'canvas'
    | 'terminal'
    | 'protocol'
    | 'eventlog'
    | 'search'
    | 'native';

/**
 * Where the demo stands at build time. Purely a catalog label — the runtime decides
 * on its own whether it got a live stream or fell back to the recorded trace.
 */
export type DemoStatus =
    | 'live'
    | 'recorded'
    | 'offline';

/**
 * How the screen arrived at its current state. Drives the "recorded replay" badge,
 * and gates the control buttons: you cannot kill a node in a recording.
 */
export type ConnectionStatus =
    | 'connecting'
    | 'live'
    | 'replay'
    | 'error';

/**
 * One button on the control bar.
 *
 * Buttons are GENERATED from this list and never written by hand — that is what keeps
 * a new demo from touching the shell.
 */
export interface Control {
    /** Visible button text. */
    label: string;
    method: 'GET' | 'POST' | 'DELETE';
    /** Endpoint the button calls, e.g. `/demos/service-discovery/control/kill`. */
    path: string;
}

/**
 * A single entry of `public/projects.json`.
 *
 * `TView` is the renderer-specific drawing config (see {@link GraphView}). It stays
 * generic on purpose: pinning it to a union of all fifteen renderers would force this
 * file to change every time a renderer is born, and the foundation must stay still.
 */
export interface ProjectManifest<TView = unknown> {
    /** Slug; matches the guide filename in the Obsidian vault. */
    id: string;
    /**
     * 1..305. The join key between vault, manifest and GitHub repo.
     * Note the vault has no zero padding (`26-service-discovery.md`) while the demo
     * repo does (`lab-026-service-discovery`) — normalize with `padStart(3, '0')`.
     */
    number: number;
    name: string;
    /** One sentence on what the system does. Shown on the card and as meta description. */
    description: string;
    renderer: RendererKey;
    /** SSE endpoint. Absent means this demo is replay-only. */
    stream?: string;
    /** Recorded `.jsonl` used as fallback when the backend is unreachable. */
    trace?: string;
    controls?: Control[];
    /** Languages and infrastructure, for the card badges. */
    stack: string[];
    repo: string;
    status: DemoStatus;
    /**
     * Drawing config read by the renderer.
     *
     * ALL domain vocabulary lives here. This is the field that lets one renderer serve
     * twenty-six demos without a single `if` on the project id.
     */
    view?: TView;
}

/**
 * The props every renderer receives — always this shape, no exceptions.
 *
 * A renderer never learns where the state came from: a live SSE stream and a recorded
 * trace are indistinguishable from in here. That is what makes the fallback provable.
 */
export interface RendererProps<TView, TState> {
    manifest: ProjectManifest<TView>;
    state: TState;
    connection: ConnectionStatus;
}
