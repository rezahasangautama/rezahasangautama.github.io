const DB_NAME = 'reza_portfolio_models_db';
const DB_VERSION = 1;
const STORE_NAME = 'models';

export interface StoredModelRecord {
  projectId: string;
  name: string;
  blob: Blob;
  updatedAt: number;
}

function openModelsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'projectId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open model storage.'));
  });
}

export async function saveModelBlob(
  projectId: string,
  name: string,
  blob: Blob
): Promise<void> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredModelRecord = {
      projectId,
      name,
      blob,
      updatedAt: Date.now(),
    };
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save 3D model.'));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteModelBlob(projectId: string): Promise<void> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(projectId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to remove 3D model.'));
    tx.oncomplete = () => db.close();
  });
}

export async function loadAllModelRecords(): Promise<StoredModelRecord[]> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => {
      const records = (req.result || []) as StoredModelRecord[];
      resolve(records.filter((rec) => rec && rec.projectId && rec.blob));
    };
    req.onerror = () => reject(req.error || new Error('Failed to load saved 3D models.'));
    tx.oncomplete = () => db.close();
  });
}

export async function loadAllModelBlobs(): Promise<
  Record<string, { url: string; name: string }>
> {
  const records = await loadAllModelRecords();
  const map: Record<string, { url: string; name: string }> = {};
  for (const rec of records) {
    map[rec.projectId] = {
      url: URL.createObjectURL(rec.blob),
      name: rec.name || 'Saved 3D Model',
    };
  }
  return map;
}
