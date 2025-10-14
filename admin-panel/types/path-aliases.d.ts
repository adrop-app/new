// Helper module declarations so editors/TS server reliably resolve path aliases
// Maps imports like `@/types/team-management` to the actual file in ./types

declare module '@/types/team-management' {
  export * from './team-management';
}
