import { NextRequest, NextResponse } from 'next/server'
import { buildSnapshot, saveSnapshotToDisk, listBackups, readBackupFile, restoreFromSnapshot } from '@/lib/backup-service'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') || 'list'

  try {
    if (type === 'list') {
      const backups = listBackups()
      return NextResponse.json({ backups })
    }
    if (type === 'file') {
      const date = searchParams.get('date') || ''
      const name = searchParams.get('name') || ''
      const content = readBackupFile(date, name)
      if (!content) return new NextResponse('Not found', { status: 404 })
      return new NextResponse(content, {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${name}"`
        }
      })
    }
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') || 'run'
  try {
    if (type === 'run') {
      const snap = buildSnapshot()
      const saved = saveSnapshotToDisk(snap)
      return NextResponse.json({ date: saved.dateFolder, name: saved.fileName, size: saved.size })
    }
    if (type === 'restore') {
      const body = await req.json().catch(() => ({}))
      const snap = body?.snapshot
      if (!snap) return NextResponse.json({ error: 'snapshot missing' }, { status: 400 })
      restoreFromSnapshot(snap)
      return NextResponse.json({ ok: true })
    }
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'error' }, { status: 500 })
  }
}