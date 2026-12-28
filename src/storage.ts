// Retain compatibility with the first release's localStorage-only vault.
// Persist only the authenticated envelope, even for large image projects.
const pointer = "indexeddb-v1";
function transaction(slot: string, value?: string) {
  return new Promise<string>((resolve, reject) => {
    const request = indexedDB.open("ChessClueStudio", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("vaults");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(
        "vaults",
        value === undefined ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("vaults");
      const read = value === undefined ? store.get(slot) : null;
      if (value !== undefined) store.put(value, slot);
      tx.oncomplete = () => {
        db.close();
        resolve(read?.result ?? "");
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export async function storeVault(slot: string, envelope: string) {
  if (envelope.length < 2000000 && localStorage.getItem(slot) !== pointer) {
    try {
      localStorage.setItem(slot, envelope);
      return;
    } catch {
      /* low quota */
    }
  }
  await transaction(slot, envelope);
  localStorage.setItem(slot, pointer);
}
export async function readVault(slot: string) {
  const value = localStorage.getItem(slot);
  return value === pointer ? transaction(slot) : value || "";
}
