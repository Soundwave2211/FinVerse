import * as FileSystem from "expo-file-system/legacy";

const STORAGE_FILE_URI = `${FileSystem.documentDirectory ?? ""}finverse-storage.json`;
const LEGACY_STORAGE_FILE_URI = `${FileSystem.documentDirectory ?? ""}dhanshiksha-storage.json`;

let storageCache: Record<string, string> | null = null;
let storageLoadPromise: Promise<Record<string, string>> | null = null;

async function loadStorage(): Promise<Record<string, string>> {
  if (storageCache) {
    return storageCache;
  }

  if (storageLoadPromise) {
    return storageLoadPromise;
  }

  storageLoadPromise = (async () => {
    if (!FileSystem.documentDirectory) {
      storageCache = {};
      return storageCache;
    }

    try {
      const info = await FileSystem.getInfoAsync(STORAGE_FILE_URI);
      if (!info.exists) {
        const legacyInfo = await FileSystem.getInfoAsync(LEGACY_STORAGE_FILE_URI);
        if (!legacyInfo.exists) {
          storageCache = {};
          return storageCache;
        }

        const legacyRaw = await FileSystem.readAsStringAsync(LEGACY_STORAGE_FILE_URI);
        const legacyParsed = JSON.parse(legacyRaw) as unknown;
        storageCache =
          legacyParsed && typeof legacyParsed === "object"
            ? (legacyParsed as Record<string, string>)
            : {};
        await persistStorage(storageCache);
        return storageCache;
      }

      const raw = await FileSystem.readAsStringAsync(STORAGE_FILE_URI);
      const parsed = JSON.parse(raw) as unknown;
      storageCache = parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
      return storageCache;
    } catch {
      storageCache = {};
      return storageCache;
    } finally {
      storageLoadPromise = null;
    }
  })();

  return storageLoadPromise;
}

async function persistStorage(nextStorage: Record<string, string>): Promise<void> {
  if (!FileSystem.documentDirectory) {
    return;
  }

  try {
    await FileSystem.writeAsStringAsync(STORAGE_FILE_URI, JSON.stringify(nextStorage));
  } catch {
    // Best-effort persistence for Expo Go compatibility.
  }
}

export async function getStoredValue(key: string): Promise<string | null> {
  const storage = await loadStorage();
  return storage[key] ?? null;
}

export async function setStoredValue(key: string, value: string): Promise<void> {
  const storage = await loadStorage();
  const nextStorage = { ...storage, [key]: value };
  storageCache = nextStorage;
  await persistStorage(nextStorage);
}

export async function removeStoredValue(key: string): Promise<void> {
  const storage = await loadStorage();
  if (!(key in storage)) {
    return;
  }

  const nextStorage = { ...storage };
  delete nextStorage[key];
  storageCache = nextStorage;
  await persistStorage(nextStorage);
}
