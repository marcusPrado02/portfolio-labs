export type RendererKey = 
    | 'graph' 
    | 'table'
    | 'pipeline'
    | 'timeline'
    | 'gauge'
    | 'tree'
    | 'timeseries'
    | 'diff'
    | 'canvas'
    | 'terminal'
    | 'protocol'
    | 'eventlog'
    | 'search'
    | 'native';

export type DemoStatus =
    | 'live'
    | 'recorded'
    | 'offline';

export type ConnectionStatus =
    | 'connecting'
    | 'live'
    | 'replay'
    | 'error';

export interface Control {
    label: string;
    method: 'GET' | 'POST' | 'DELETE';
}

export interface ProjectManifest<Tview = unknown> {
    id: string;
    number: number;
    name: string;
    description: string;
    renderer: RendererKey;
    stream?: string;
    trace?: string;
    controls?: Control[];
    stack: string[];
    repo: string;
    status: DemoStatus;
    view?: Tview;
}

export interface RendererProps<Tview, TState> {
    manifest: ProjectManifest<Tview>;
    state: TState;
    connection: ConnectionStatus;
}