const DB_NAME = 'memora-local';
const DB_VERSION = 1;
const STORES = ['cards', 'subjects', 'sessions', 'reviews', 'achievements'];

function openDB() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB is unavailable in this browser.'));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open local database.'));
    request.onblocked = () => reject(new Error('Close older MEMORA tabs to upgrade the local database.'));
  });
}

let dbPromise;
function db() {
  if (!dbPromise) dbPromise = openDB().catch(error => { dbPromise = null; throw error; });
  return dbPromise;
}

export async function getAll(store) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const request = database.transaction(store, 'readonly').objectStore(store).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function getOne(store, id) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const request = database.transaction(store, 'readonly').objectStore(store).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function put(store, value) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(store, 'readwrite');
    tx.objectStore(store).put(value);
    tx.oncomplete = () => resolve(value);
    tx.onerror = () => reject(tx.error || new Error('Could not save data.'));
    tx.onabort = () => reject(tx.error || new Error('Save was cancelled.'));
  });
}

export async function remove(store, id) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(store, 'readwrite');
    tx.objectStore(store).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearStore(store) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(store, 'readwrite');
    tx.objectStore(store).clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function replaceAll(records) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(STORES, 'readwrite');
    for (const store of STORES) {
      const objectStore = tx.objectStore(store);
      objectStore.clear();
      for (const record of records[store] || []) objectStore.put(record);
    }
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('Could not import data.'));
    tx.onabort = () => reject(tx.error || new Error('Import transaction was cancelled.'));
  });
}

export async function exportAll() {
  const result = {};
  for (const store of STORES) result[store] = await getAll(store);
  return { format: 'memora-backup', version: 1, exportedAt: new Date().toISOString(), data: result };
}

export async function importAll(backup) {
  if (!backup || backup.format !== 'memora-backup' || !backup.data || backup.version !== 1) {
    throw new Error('This file is not a supported MEMORA backup.');
  }
  const data = {};
  for (const store of STORES) {
    const rows = backup.data[store] ?? [];
    if (!Array.isArray(rows) || rows.some(row => !row || typeof row.id !== 'string')) {
      throw new Error(`Invalid ${store} records in backup.`);
    }
    data[store] = rows;
  }
  await replaceAll(data);
  return true;
}

export const storeNames = [...STORES];
