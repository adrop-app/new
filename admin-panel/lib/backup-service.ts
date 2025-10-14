// Server-side backup service: builds snapshot JSON and reads/writes backup files
import fs from 'fs'
import path from 'path'
import { readMembers, readRoles, readDepartments, writeMembers, writeRoles, writeDepartments } from './data-storage'

export type BackupSnapshot = {
  meta: {
    createdAt: string
    version: number
    app?: { name: string; version?: string }
  }
  data: {
    teamManagement: {
      members: any[]
      roles: any[]
      departments: any[]
    }
  }
}

const SERVER_BACKUP_DIR = path.join(process.cwd(), 'server-backups')

function ensureDir(p: string) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true })
}

export function buildSnapshot(): BackupSnapshot {
  const now = new Date()
  let appVersion: string | undefined
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf-8'))
    appVersion = pkg?.version
  } catch {}

  return {
    meta: {
      createdAt: now.toISOString(),
      version: 1,
      app: { name: 'A-DROP Admin', version: appVersion }
    },
    data: {
      teamManagement: {
        members: readMembers(),
        roles: readRoles(),
        departments: readDepartments()
      }
    }
  }
}

export function saveSnapshotToDisk(snap: BackupSnapshot) {
  const now = new Date(snap.meta.createdAt)
  const pad = (n: number) => n.toString().padStart(2, '0')
  const dateFolder = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const fileName = `${pad(now.getHours())}-${pad(now.getMinutes())}.json`

  ensureDir(SERVER_BACKUP_DIR)
  const dayDir = path.join(SERVER_BACKUP_DIR, dateFolder)
  ensureDir(dayDir)
  const fullPath = path.join(dayDir, fileName)
  fs.writeFileSync(fullPath, JSON.stringify(snap, null, 2), 'utf-8')
  const stat = fs.statSync(fullPath)
  return { dateFolder, fileName, size: stat.size, fullPath }
}

export function listBackups() {
  ensureDir(SERVER_BACKUP_DIR)
  const days = fs.readdirSync(SERVER_BACKUP_DIR).filter(d => fs.statSync(path.join(SERVER_BACKUP_DIR, d)).isDirectory())
  const result = days.sort().map(date => {
    const files = fs.readdirSync(path.join(SERVER_BACKUP_DIR, date)).filter(f => f.endsWith('.json'))
    return {
      date,
      files: files.sort().map(name => {
        const fp = path.join(SERVER_BACKUP_DIR, date, name)
        const st = fs.statSync(fp)
        return { name, size: st.size, mtime: st.mtime.toISOString() }
      })
    }
  })
  return result
}

export function readBackupFile(dateFolder: string, fileName: string) {
  const full = path.join(SERVER_BACKUP_DIR, dateFolder, fileName)
  if (!full.startsWith(SERVER_BACKUP_DIR)) throw new Error('Invalid path')
  if (!fs.existsSync(full)) return null
  const content = fs.readFileSync(full, 'utf-8')
  return content
}

export function restoreFromSnapshot(snap: BackupSnapshot) {
  // Minimal restore: team management datasets
  const tm = snap?.data?.teamManagement
  if (!tm) throw new Error('Invalid snapshot: teamManagement missing')
  writeMembers(Array.isArray(tm.members) ? tm.members : [])
  writeRoles(Array.isArray(tm.roles) ? tm.roles : [])
  writeDepartments(Array.isArray(tm.departments) ? tm.departments : [])
  return true
}
