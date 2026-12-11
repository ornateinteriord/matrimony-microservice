export interface DraftPhotoRecord {
  id: string;
  registerNo: string;
  file: File;
  createdAt: number;
}

const DB_NAME = "profile_photo_drafts";
const STORE_NAME = "drafts";
const DB_VERSION = 1;

const openDraftDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not supported"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("registerNo", "registerNo", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const getDraftPhotos = async (registerNo: string): Promise<DraftPhotoRecord[]> => {
  if (!registerNo) return [];
  try {
    const db = await openDraftDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const index = store.index("registerNo");
      const request = index.getAll(IDBKeyRange.only(registerNo));

      request.onsuccess = () => {
        const records = (request.result as DraftPhotoRecord[]) || [];
        records.sort((a, b) => a.createdAt - b.createdAt);
        resolve(records);
      };
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
};

export const saveDraftPhotos = async (records: DraftPhotoRecord[]): Promise<void> => {
  if (records.length === 0) return;
  try {
    const db = await openDraftDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      records.forEach((record) => store.put(record));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore storage errors gracefully
  }
};

export const deleteDraftPhoto = async (id: string): Promise<void> => {
  if (!id) return;
  try {
    const db = await openDraftDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore storage errors gracefully
  }
};

export const clearDraftPhotos = async (registerNo: string): Promise<void> => {
  if (!registerNo) return;
  try {
    const records = await getDraftPhotos(registerNo);
    if (records.length === 0) return;
    const db = await openDraftDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      records.forEach((record) => store.delete(record.id));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore storage errors gracefully
  }
};

export const getDraftPrimaryId = (registerNo: string): string => {
  if (!registerNo) return "";
  try {
    return localStorage.getItem(`photo_draft_primary_${registerNo}`) || "";
  } catch {
    return "";
  }
};

export const setDraftPrimaryId = (registerNo: string, id: string): void => {
  if (!registerNo) return;
  try {
    if (id) {
      localStorage.setItem(`photo_draft_primary_${registerNo}`, id);
    } else {
      localStorage.removeItem(`photo_draft_primary_${registerNo}`);
    }
  } catch {
    // Ignore storage errors gracefully
  }
};

export const clearDraftPrimaryId = (registerNo: string): void => {
  if (!registerNo) return;
  try {
    localStorage.removeItem(`photo_draft_primary_${registerNo}`);
  } catch {
    // Ignore storage errors gracefully
  }
};
