// Simple IndexedDB helper to persist FileSystemDirectoryHandle
// Works in Chromium-based browsers that support structured clone of handles.

const DB_NAME = 'backup-handles'
const STORE = 'handles'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      return reject(new Error('IndexedDB not supported'))
    }
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('IDB open error'))
  })
}

export async function saveDeviceDirHandle(handle: any) {
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
      const store = tx.objectStore(STORE)
      store.put(handle, 'deviceDir')
    })
    db.close()
    return true
  } catch {
    return false
  }
}

export async function getDeviceDirHandle(): Promise<any | null> {
  try {
    const db = await openDb()
    const value = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly')
      tx.onerror = () => reject(tx.error)
      const store = tx.objectStore(STORE)
      const req = store.get('deviceDir')
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = () => reject(req.error)
    })
    db.close()
    return value || null
  } catch {
    return null
  }
}

export async function clearDeviceDirHandle() {
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
      const store = tx.objectStore(STORE)
      store.delete('deviceDir')
    })
    db.close()
    return true
  } catch {
    return false
  }
}
