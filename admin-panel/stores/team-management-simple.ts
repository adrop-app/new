// ===============================================
// 🏪 Store ساده مدیریت تیم
// ===============================================

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { 
  Personnel as TeamMember, 
  Role as EmployeeRole, 
  SystemUser
} from '@/types/team-management';

// Department interface locally (until export is fixed)
interface Department {
  id: string;
  name: string;
  description: string;
  managerId?: string;
  isActive: boolean;
}

interface TeamManagementState {
  // State
  members: TeamMember[];
  roles: EmployeeRole[];
  users: SystemUser[];
  departments: Department[];
  loading: boolean;
  error: string | null;

  // Team Members Actions
  fetchMembers: () => Promise<void>;
  createMember: (data: Partial<TeamMember>) => Promise<boolean>;
  updateMember: (id: string, data: Partial<TeamMember>) => Promise<boolean>;
  deleteMember: (id: string) => Promise<boolean>;

  // Roles Actions
  fetchRoles: () => Promise<void>;
  createRole: (data: Partial<EmployeeRole>) => Promise<boolean>;
  updateRole: (id: string, data: Partial<EmployeeRole>) => Promise<boolean>;
  deleteRole: (id: string) => Promise<boolean>;

  // Users Actions
  fetchUsers: () => Promise<void>;
  createUser: (data: Partial<SystemUser>) => Promise<boolean>;
  updateUser: (id: string, data: Partial<SystemUser>) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;

  // Departments Actions
  fetchDepartments: () => Promise<void>;
  createDepartment: (data: Partial<Department>) => Promise<boolean>;
  updateDepartment: (id: string, data: Partial<Department>) => Promise<boolean>;
  deleteDepartment: (id: string) => Promise<boolean>;

  // Utility Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useTeamManagementStore = create<TeamManagementState>()(
  devtools(
    (set, get) => ({
      // Initial State
      members: [],
      roles: [],
      users: [],
      departments: [],
      loading: false,
      error: null,

      // Team Members Actions
      fetchMembers: async () => {
        set({ loading: true, error: null });
        try {
          const response = await fetch('/api/team-management/members');
          if (response.ok) {
            const result = await response.json();
            const members = result.data || result || [];
            set({ members: Array.isArray(members) ? members : [], loading: false });
          } else {
            throw new Error('خطا در دریافت اعضای تیم');
          }
        } catch (error) {
          set({ 
            members: [], // اطمینان از اینکه همیشه آرایه است
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
        }
      },

      createMember: async (data: Partial<TeamMember>) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch('/api/team-management/members', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (response.ok) {
            const result = await response.json();
            const newMember = result.data || result;
            set(state => ({ 
              members: [...state.members, newMember], 
              loading: false 
            }));
            return true;
          } else {
            throw new Error('خطا در ایجاد عضو جدید');
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      updateMember: async (id: string, data: Partial<TeamMember>) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/team-management/members/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (response.ok) {
            const updatedMember = await response.json();
            set(state => ({ 
              members: state.members.map(m => m.id === id ? updatedMember : m), 
              loading: false 
            }));
            return true;
          } else {
            throw new Error('خطا در بروزرسانی عضو');
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      deleteMember: async (id: string) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/team-management/members/${id}`, {
            method: 'DELETE'
          });
          
          if (response.ok) {
            set(state => ({ 
              members: state.members.filter(m => m.id !== id), 
              loading: false 
            }));
            return true;
          } else {
            throw new Error('خطا در حذف عضو');
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      // Roles Actions
      fetchRoles: async () => {
        set({ loading: true, error: null });
        try {
          const response = await fetch('/api/team-management/roles');
          if (response.ok) {
            const result = await response.json();
            const roles = result.data || result || [];
            set({ roles: Array.isArray(roles) ? roles : [], loading: false });
          } else {
            throw new Error('خطا در دریافت نقش‌ها');
          }
        } catch (error) {
          set({ 
            roles: [],
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
        }
      },

      createRole: async (data: Partial<EmployeeRole>) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch('/api/team-management/roles', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (!response.ok) throw new Error('Failed to create role');
          
          const result = await response.json();
          const newRole = result.data;
          
          set(state => ({ 
            roles: [...state.roles, newRole], 
            loading: false 
          }));
          return true;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      updateRole: async (id: string, data: Partial<EmployeeRole>) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/team-management/roles?id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (!response.ok) throw new Error('Failed to update role');
          
          const result = await response.json();
          const updatedRole = result.data;
          
          set(state => ({ 
            roles: state.roles.map(r => r.id === id ? updatedRole : r), 
            loading: false 
          }));
          return true;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      deleteRole: async (id: string) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/team-management/roles?id=${id}`, {
            method: 'DELETE'
          });
          
          if (!response.ok) throw new Error('Failed to delete role');
          
          set(state => ({ 
            roles: state.roles.filter(r => r.id !== id), 
            loading: false 
          }));
          return true;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      // Users Actions
      fetchUsers: async () => {
        set({ loading: true, error: null });
        try {
          // Mock data - دیتابیس خالی شده برای تست
          const mockUsers: SystemUser[] = [];
          
          set({ users: mockUsers, loading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
        }
      },

      createUser: async (data: Partial<SystemUser>) => {
        set({ loading: true, error: null });
        try {
          const newUser: SystemUser = {
            id: `user-${Date.now()}`,
            username: data.username || '',
            email: data.email || '',
            fullName: data.fullName || '',
            roles: data.roles || [],
            permissions: data.permissions || [],
            isActive: data.isActive ?? true,
            createdAt: new Date(),
            updatedAt: new Date(),
            avatar: data.avatar
          };
          
          set(state => ({ 
            users: [...state.users, newUser], 
            loading: false 
          }));
          return true;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      updateUser: async (id: string, data: Partial<SystemUser>) => {
        set({ loading: true, error: null });
        try {
          set(state => ({ 
            users: state.users.map(u => u.id === id ? { ...u, ...data, updatedAt: new Date() } : u), 
            loading: false 
          }));
          return true;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      deleteUser: async (id: string) => {
        set({ loading: true, error: null });
        try {
          set(state => ({ 
            users: state.users.filter(u => u.id !== id), 
            loading: false 
          }));
          return true;
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      // Departments Actions
      fetchDepartments: async () => {
        set({ loading: true, error: null });
        try {
          const response = await fetch('/api/team-management/departments');
          if (response.ok) {
            const result = await response.json();
            const departments = result.data || result || [];
            set({ departments: Array.isArray(departments) ? departments : [], loading: false });
          } else {
            throw new Error('خطا در دریافت بخش‌ها');
          }
        } catch (error) {
          set({ 
            departments: [],
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
        }
      },

      createDepartment: async (data: Partial<Department>) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch('/api/team-management/departments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (response.ok) {
            const result = await response.json();
            const newDepartment = result.data || result;
            set(state => ({ 
              departments: [...state.departments, newDepartment], 
              loading: false 
            }));
            return true;
          } else {
            throw new Error('خطا در ایجاد بخش جدید');
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      updateDepartment: async (id: string, data: Partial<Department>) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/team-management/departments/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          
          if (response.ok) {
            const updatedDepartment = await response.json();
            set(state => ({ 
              departments: state.departments.map(d => d.id === id ? updatedDepartment : d), 
              loading: false 
            }));
            return true;
          } else {
            throw new Error('خطا در بروزرسانی بخش');
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      deleteDepartment: async (id: string) => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/team-management/departments/${id}`, {
            method: 'DELETE'
          });
          
          if (response.ok) {
            set(state => ({ 
              departments: state.departments.filter(d => d.id !== id), 
              loading: false 
            }));
            return true;
          } else {
            throw new Error('خطا در حذف بخش');
          }
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'خطای نامشخص', 
            loading: false 
          });
          return false;
        }
      },

      // Utility Actions
      setLoading: (loading: boolean) => set({ loading }),
      setError: (error: string | null) => set({ error }),
      clearError: () => set({ error: null })
    }),
    {
      name: 'team-management-store'
    }
  )
);
