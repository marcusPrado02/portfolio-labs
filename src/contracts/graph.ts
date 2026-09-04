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
    status?: StatusToken;
    role?: string;
    color?: string;
    shape?: 'circle' | 'square' | 'triangle' | 'diamond';
    size?: number;
    group?: string; 
    metadata?: Record<string, string | number>;
}

export interface GraphEdge {
    id: string;
    from: string;
    to: string;
    label?: string;
    color?: string;
    width?: number;
}


export interface GraphState {
    nodes: GraphNode[];
    edges: GraphEdge[];
}

export type GraphDelta = 
    | { type: 'node_add'; node: GraphNode }
    | { type: 'node_update'; node: GraphNode }
    | { type: 'node_remove'; node: GraphNode }
    | { type: 'edge_add'; edge: GraphEdge }
    | { type: 'edge_update'; edge: GraphEdge }
    | { type: 'edge_remove'; edge: GraphEdge };

export interface StateSpec {
    label: string;
    token: StatusToken;
}

export interface GraphView {
    states: Record<string, StateSpec>;
    emphasis?: { field: 'role' | 'group' | 'status'; values: string[] };
    meta?: { key: string; label: string }[]; 
}