// IndexedDB utility for persistent storage (like Excalidraw)
const DB_NAME = 'harada-method'
const DB_VERSION = 1
const STORE_GRID = 'grid'
const STORE_CHECKINS = 'checkins'

let db: IDBDatabase | null = null

export async function initDB(): Promise<IDBDatabase> {
  if (db) {
    return db
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => {
      reject(request.error)
    }

    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result

      // Create object stores if they don't exist
      if (!database.objectStoreNames.contains(STORE_GRID)) {
        database.createObjectStore(STORE_GRID, { keyPath: 'id' })
      }

      if (!database.objectStoreNames.contains(STORE_CHECKINS)) {
        database.createObjectStore(STORE_CHECKINS, { keyPath: 'id' })
      }
    }
  })
}

export async function saveGrid(data: { mainGoal: string; cells: any[] }): Promise<void> {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_GRID], 'readwrite')
    const store = transaction.objectStore(STORE_GRID)
    
    const request = store.put({ id: 'current', ...data })
    
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function loadGrid(): Promise<{ mainGoal: string; cells: any[] } | null> {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_GRID], 'readonly')
    const store = transaction.objectStore(STORE_GRID)
    const request = store.get('current')

    request.onsuccess = () => {
      const result = request.result
      if (result) {
        const { id, ...data } = result
        resolve(data)
      } else {
        resolve(null)
      }
    }

    request.onerror = () => reject(request.error)
  })
}

export async function saveCheckins(checkins: any): Promise<void> {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_CHECKINS], 'readwrite')
    const store = transaction.objectStore(STORE_CHECKINS)
    
    const request = store.put({ id: 'current', checkins })
    
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function loadCheckins(): Promise<any | null> {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_CHECKINS], 'readonly')
    const store = transaction.objectStore(STORE_CHECKINS)
    const request = store.get('current')

    request.onsuccess = () => {
      const result = request.result
      if (result) {
        resolve(result.checkins)
      } else {
        resolve(null)
      }
    }

    request.onerror = () => reject(request.error)
  })
}

