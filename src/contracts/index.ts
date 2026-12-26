/**
 * The shared foundation. Everything else in `src/` depends on this folder, and this folder
 * depends on nothing — if a file here ever needs an import from `renderers/`, `stream/` or
 * `components/`, the layering has inverted.
 */
export * from './manifest';
export * from './graph';
export * from './stream';
export * from './gauge';
