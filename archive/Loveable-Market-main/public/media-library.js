(() => {
  const databaseName = "maker-row-media";
  const storeName = "assets";
  let databasePromise;

  function openDatabase() {
    if (!databasePromise) {
      databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(databaseName, 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore(storeName, { keyPath: "id" });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () =>
          reject(request.error ?? new Error("Could not open the local media library."));
      });
    }
    return databasePromise;
  }

  async function requestFromStore(mode, action) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = action(transaction.objectStore(storeName));
      let result;
      request.onsuccess = () => {
        result = request.result;
      };
      request.onerror = () =>
        reject(request.error ?? new Error("Could not access the local media library."));
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = () =>
        reject(transaction.error ?? new Error("The media operation failed."));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error("The local media operation was aborted."));
    });
  }

  window.MakerRowMedia = {
    async save(blob, name) {
      if (!(blob instanceof Blob)) {
        throw new TypeError("Only browser files can be saved to the local media library.");
      }
      const asset = {
        id: crypto.randomUUID(),
        name: name || "Untitled media",
        type: blob.type || "application/octet-stream",
        createdAt: new Date().toISOString(),
        blob,
      };
      await requestFromStore("readwrite", (store) => store.put(asset));
      return {
        id: asset.id,
        name: asset.name,
        type: asset.type,
        createdAt: asset.createdAt,
      };
    },
    async list() {
      const database = await openDatabase();
      return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, "readonly");
        const request = transaction.objectStore(storeName).openCursor();
        const assets = [];
        let cursorComplete = false;
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            const { id, name, type, createdAt } = cursor.value;
            assets.push({ id, name, type, createdAt });
            cursor.continue();
          } else {
            cursorComplete = true;
          }
        };
        request.onerror = () =>
          reject(request.error ?? new Error("Could not list the local media library."));
        transaction.oncomplete = () => {
          if (!cursorComplete) {
            reject(new Error("The local media listing ended unexpectedly."));
            return;
          }
          assets.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
          resolve(assets);
        };
        transaction.onerror = () =>
          reject(transaction.error ?? new Error("The media listing failed."));
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("The media listing was aborted."));
      });
    },
    async get(id) {
      const asset = await requestFromStore("readonly", (store) => store.get(id));
      return asset ?? null;
    },
  };
})();
