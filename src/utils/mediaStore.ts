const DB_NAME = 'karim_lala_brand_media_v1';
const STORE_NAME = 'assets';
const DB_VERSION = 1;

export type MediaAssetKey = 'dp' | 'voice' | 'bgVideo';

export interface StoredMediaAsset {
  key: MediaAssetKey;
  blob: Blob;
  fileName: string;
  mimeType: string;
  updatedAt: number;
  focalX?: number;
  focalY?: number;
  zoom?: number;
  opacity?: number;
}

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open media storage.'));
  });
}

export async function saveMediaAsset(asset: StoredMediaAsset): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(asset);

    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to store media asset.'));
    };
  });
}

export async function loadMediaAsset(key: MediaAssetKey): Promise<StoredMediaAsset | null> {
  try {
    const db = await openMediaDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);

      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredMediaAsset | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('Failed to read media asset.'));
      };
    });
  } catch {
    return null;
  }
}

export async function deleteMediaAsset(key: MediaAssetKey): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(key);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to delete media asset.'));
      };
    });
  } catch {
    // Gracefully ignore storage errors in restricted environments
  }
}
