/**
 * State and vocabulary for the `graph` renderer — 26 demos of the catalog.
 *
 * Nothing in this file names a domain. No `passing`, no `leader`, no `infected`: those are
 * strings the backend sends and the manifest translates. The moment a domain term appears
 * here, the renderer stops serving the other twenty-five demos.
 */

/**
 * The CLOSED presentation palette. Every one of these maps to a `--status-*` custom
 * property in `styles/tokens.css`.
 *
 * The domain side is open (any string), the color side is bounded. That split is the whole
 * trick: demos bring unlimited vocabulary, the theme stays a fixed set of six.
 */
export type StatusToken =
    | 'ok'
    | 'warn'
    | 'danger'
    | 'idle'
    | 'active'
    | 'neutral';

export interface GraphNode {
    id: string;
    label: string;
    /**
     * Free-form DOMAIN string — `"passing"`, `"leader"`, `"mining"`, whatever the backend
     * speaks. It is deliberately NOT a {@link StatusToken}: the mapping to a token lives in
     * {@link GraphView.states}, so the same renderer paints Raft and gossip without knowing
     * either. Typing this as a token would make `GraphView.states` dead code.
     */
    status: string;
    /**
     * Dynamic role — `"leader"`, `"coordinator"`, `"registry"`, `"lock-holder"`.
     * Target of {@link GraphView.emphasis}. One mechanism covers leader election (030),
     * two-phase commit (040), distributed locks (037) and mining (201).
     */
    role?: string;
    /**
     * Spatial partition. Distinct groups are laid out as separate arcs, so a network split
     * reads as two visible islands. Edges crossing groups derive their own broken styling —
     * no dedicated event needed.
     */
    group?: string;
    /** Domain fields for the detail panel — TTL, term, address. See {@link GraphView.metadata}. */
    metadata?: Record<string, string | number>;
}

export interface GraphEdge {
    /** Stable identity: keeps React keys steady and makes removal a single-field lookup. */
    id: string;
    from: string;
    to: string;
    label?: string;
}

/** The complete graph. This is the payload of a `snapshot`. */
export interface GraphState {
    nodes: GraphNode[];
    edges: GraphEdge[];
}

/**
 * Every change in any of the 26 graph demos fits in these operations.
 *
 * The five domain concepts the original design listed all collapse into structural ops:
 *
 * | Domain concept   | Operation                        |
 * |------------------|----------------------------------|
 * | `registered`     | `node_add` + `edge_add`          |
 * | `heartbeat`      | `node_update` (metadata changed) |
 * | `expired`        | `node_update` (status changed)   |
 * | `leader_changed` | `node_update` (role changed)     |
 * | `partitioned`    | `node_update` (group changed)    |
 *
 * Updates carry the WHOLE node rather than a patch. Costs a few bytes per heartbeat and
 * buys back the absence of merge semantics — no deep-merge questions, no "does metadata
 * replace or extend" trap.
 *
 * If a new graph demo ever needs a seventh operation, the model broke. Stop and revisit
 * before adding it.
 */
export type GraphDelta =
    | { type: 'node_add'; node: GraphNode }
    | { type: 'node_update'; node: GraphNode }
    | { type: 'node_remove'; id: string }
    | { type: 'edge_add'; edge: GraphEdge }
    | { type: 'edge_update'; edge: GraphEdge }
    | { type: 'edge_remove'; id: string };

/** How one domain status is presented. Declared in the manifest, never in code. */
export interface StateSpec {
    /** Human label for the legend and the detail panel. */
    label: string;
    token: StatusToken;
    /**
     * Optional glyph override. Lives here rather than on {@link GraphNode} on purpose:
     * appearance is declared by the manifest, never sent by the stream. A backend able to
     * push its own colors and shapes would bypass the token palette entirely.
     */
    shape?: 'circle' | 'square' | 'triangle' | 'diamond';
}

/** `manifest.view` for any project whose renderer is `graph`. */
export interface GraphView {
    /** Keyed by {@link GraphNode.status}. Also generates the on-screen legend. */
    states: Record<string, StateSpec>;
    /**
     * Which field/value combination gets visual emphasis — a ring around the node.
     * `values` is a list so a demo can highlight several roles at once (e.g. both
     * `coordinator` and `participant` in two-phase commit).
     */
    emphasis?: { field: 'role' | 'group' | 'status'; values: string[] };
    /** Which {@link GraphNode.metadata} keys to surface, and under what label. */
    metadata?: { key: string; label: string }[];
}
