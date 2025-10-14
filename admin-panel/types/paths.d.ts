// Helper module declaration to resolve path alias imports in the editor's TS server
// This file is intentionally minimal and safe — it only re-exports the real types
// from './team-management' so VS Code/TS Server can resolve '@/types/team-management'.
declare module '@/types/team-management' {
  export * from './team-management';
}
