declare module '@/types/team-management' {
  // Re-export commonly used types/values from the real file to satisfy imports
  export type Personnel = import('./team-management').Personnel;
  export type PersonnelForm = import('./team-management').PersonnelForm;
  export type Role = import('./team-management').Role;
  export type RoleForm = import('./team-management').RoleForm;
  export type ShiftSchedule = import('./team-management').ShiftSchedule;
  export type ShiftScheduleForm = import('./team-management').ShiftScheduleForm;
  export type TeamStats = import('./team-management').TeamStats;
  export type Permission = import('./team-management').Permission;
  export type PermissionCategory = import('./team-management').PermissionCategory;
  export const PERMISSION_CATEGORIES: import('./team-management').PermissionCategory[];
  export type SystemUser = import('./team-management').SystemUser;
  export type DailyShift = import('./team-management').DailyShift;
  export type TeamMemberForm = import('./team-management').TeamMemberForm;
  export type ShiftFilter = import('./team-management').ShiftFilter;
  export type EmployeeRoleForm = import('./team-management').EmployeeRoleForm;
  export type TeamFilter = import('./team-management').TeamFilter;
  export type RoleAssignment = import('./team-management').RoleAssignment;
  export type EmployeeStatus = import('./team-management').EmployeeStatus;
  export type ActiveTab = import('./team-management').ActiveTab;
  export type ModalMode = import('./team-management').ModalMode;
  export type PersonnelFilter = import('./team-management').PersonnelFilter;
  export type RoleFilter = import('./team-management').RoleFilter;
}
