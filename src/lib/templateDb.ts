import type { SavedTemplate } from '../types/worksheet'

const DB_NAME = 'phieu_tv4_kntt_db'
const DB_VERSION = 1
const STORE = 'templates'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        const os = db.createObjectStore(STORE, { keyPath: 'id' })
        os.createIndex('updatedAt', 'updatedAt', { unique: false })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const store = tx.objectStore(STORE)
    let req: IDBRequest<T> | void
    try {
      req = fn(store)
    } catch (err) {
      db.close()
      reject(err)
      return
    }
    tx.oncomplete = () => {
      db.close()
      resolve(req ? req.result : undefined)
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error)
    }
  })
}

export async function listTemplates(): Promise<SavedTemplate[]> {
  try {
    const all = await withStore<SavedTemplate[]>('readonly', (s) => s.getAll())
    return (Array.isArray(all) ? all : []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
  } catch {
    return []
  }
}

export async function putTemplate(tpl: SavedTemplate): Promise<SavedTemplate> {
  await withStore('readwrite', (s) => s.put(tpl))
  return tpl
}

export async function deleteTemplateDb(id: string): Promise<void> {
  await withStore('readwrite', (s) => s.delete(id))
}
