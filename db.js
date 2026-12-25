const DB_NAME = 'AtelierArchiveDB';
const DB_VERSION = 1;
const STORE_GARMENTS = 'garments';
const STORE_OUTFITS = 'outfits';
const STORE_META = 'meta';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_GARMENTS)) {
        db.createObjectStore(STORE_GARMENTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_OUTFITS)) {
        db.createObjectStore(STORE_OUTFITS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function performTx(storeName, mode, callback) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = callback(store);
    tx.oncomplete = () => resolve(result?.result ?? result);
    tx.onerror = () => reject(tx.error);
  });
}

export const dbService = {
  async getAllGarments() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_GARMENTS, 'readonly');
      const req = tx.objectStore(STORE_GARMENTS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },
  async saveGarment(garment) {
    return performTx(STORE_GARMENTS, 'readwrite', (store) => store.put(garment));
  },
  async saveGarmentsBulk(garments) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_GARMENTS, 'readwrite');
      const store = tx.objectStore(STORE_GARMENTS);
      garments.forEach((g) => store.put(g));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  async deleteGarment(id) {
    return performTx(STORE_GARMENTS, 'readwrite', (store) => store.delete(id));
  },
  async clearSampleGarments() {
    const all = await this.getAllGarments();
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_GARMENTS, 'readwrite');
      const store = tx.objectStore(STORE_GARMENTS);
      all.filter((g) => g.isSample).forEach((g) => store.delete(g.id));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  async getAllOutfits() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_OUTFITS, 'readonly');
      const req = tx.objectStore(STORE_OUTFITS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },
  async saveOutfit(outfit) {
    return performTx(STORE_OUTFITS, 'readwrite', (store) => store.put(outfit));
  },
  async deleteOutfit(id) {
    return performTx(STORE_OUTFITS, 'readwrite', (store) => store.delete(id));
  },
  async getMeta(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(key);
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => reject(req.error);
    });
  },
  async setMeta(key, value) {
    return performTx(STORE_META, 'readwrite', (store) => store.put({ key, value }));
  },
  async exportArchiveJSON() {
    const [garments, outfits] = await Promise.all([
      this.getAllGarments(),
      this.getAllOutfits(),
    ]);
    return JSON.stringify(
      { schema: 'atelier-archive-v1', exportedAt: new Date().toISOString(), garments, outfits },
      null,
      2
    );
  },
  async importArchiveJSON(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || !Array.isArray(parsed.garments)) {
      throw new Error('Invalid Atelier Archive backup file.');
    }
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_GARMENTS, STORE_OUTFITS, STORE_META], 'readwrite');
      const gStore = tx.objectStore(STORE_GARMENTS);
      const oStore = tx.objectStore(STORE_OUTFITS);
      const mStore = tx.objectStore(STORE_META);
      gStore.clear();
      oStore.clear();
      parsed.garments.forEach((g) => gStore.put(g));
      (parsed.outfits || []).forEach((o) => oStore.put(o));
      mStore.put({ key: 'initialized', value: true });
      tx.oncomplete = () =>
        resolve({
          garmentsCount: parsed.garments.length,
          outfitsCount: (parsed.outfits || []).length,
        });
      tx.onerror = () => reject(tx.error);
    });
  },
};
