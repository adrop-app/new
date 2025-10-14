// ===============================================
// 💾 Data Storage برای Team Management
// ===============================================

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const MEMBERS_FILE = path.join(DATA_DIR, 'members.json');
const ROLES_FILE = path.join(DATA_DIR, 'roles.json'); 
const DEPARTMENTS_FILE = path.join(DATA_DIR, 'departments.json');

// Create data directory if it doesn't exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize files if they don't exist
const initFiles = () => {
  if (!fs.existsSync(MEMBERS_FILE)) {
    fs.writeFileSync(MEMBERS_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(ROLES_FILE)) {
    fs.writeFileSync(ROLES_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(DEPARTMENTS_FILE)) {
    fs.writeFileSync(DEPARTMENTS_FILE, JSON.stringify([], null, 2));
  }
};

// Read data functions
export const readMembers = () => {
  try {
    initFiles();
    const data = fs.readFileSync(MEMBERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading members:', error);
    return [];
  }
};

export const readRoles = () => {
  try {
    initFiles();
    const data = fs.readFileSync(ROLES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading roles:', error);
    return [];
  }
};

export const readDepartments = () => {
  try {
    initFiles();
    const data = fs.readFileSync(DEPARTMENTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading departments:', error);
    return [];
  }
};

// Write data functions
export const writeMembers = (members: any[]) => {
  try {
    initFiles();
    fs.writeFileSync(MEMBERS_FILE, JSON.stringify(members, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing members:', error);
    return false;
  }
};

export const writeRoles = (roles: any[]) => {
  try {
    initFiles();
    fs.writeFileSync(ROLES_FILE, JSON.stringify(roles, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing roles:', error);
    return false;
  }
};

export const writeDepartments = (departments: any[]) => {
  try {
    initFiles();
    fs.writeFileSync(DEPARTMENTS_FILE, JSON.stringify(departments, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing departments:', error);
    return false;
  }
};
