import {MMKV} from 'react-native-mmkv';

const storage = new MMKV({
  id: 'geoapp-storage',
  encryptionKey: 'geoapp-encryption-key',
});

export interface StorageKeys {
  CURRENT_RIDE: 'current_ride';
  RIDES_LIST: 'rides_list';
  USER_PROFILE: 'user_profile';
  TRACKING_STATE: 'tracking_state';
  OFFLINE_QUEUE: 'offline_queue';
  SETTINGS: 'settings';
  ROADBOOKS: 'roadbooks';
}

export const STORAGE_KEYS: StorageKeys = {
  CURRENT_RIDE: 'current_ride',
  RIDES_LIST: 'rides_list',
  USER_PROFILE: 'user_profile',
  TRACKING_STATE: 'tracking_state',
  OFFLINE_QUEUE: 'offline_queue',
  SETTINGS: 'settings',
  ROADBOOKS: 'roadbooks',
};

class LocalDB {
  private static instance: LocalDB;

  private constructor() {}

  static getInstance(): LocalDB {
    if (!LocalDB.instance) {
      LocalDB.instance = new LocalDB();
    }
    return LocalDB.instance;
  }

  set<T>(key: string, value: T): void {
    const jsonValue = JSON.stringify(value);
    storage.set(key, jsonValue);
  }

  get<T>(key: string): T | null {
    const jsonValue = storage.getString(key);
    if (!jsonValue) {
      return null;
    }
    try {
      return JSON.parse(jsonValue) as T;
    } catch {
      return null;
    }
  }

  delete(key: string): void {
    storage.delete(key);
  }

  contains(key: string): boolean {
    return storage.contains(key);
  }

  getAllKeys(): string[] {
    return storage.getAllKeys();
  }

  clearAll(): void {
    storage.clearAll();
  }

  setString(key: string, value: string): void {
    storage.set(key, value);
  }

  getString(key: string): string | undefined {
    return storage.getString(key);
  }

  setNumber(key: string, value: number): void {
    storage.set(key, value);
  }

  getNumber(key: string): number | undefined {
    return storage.getNumber(key);
  }

  setBoolean(key: string, value: boolean): void {
    storage.set(key, value);
  }

  getBoolean(key: string): boolean | undefined {
    return storage.getBoolean(key);
  }

  appendToArray<T>(key: string, item: T): void {
    const existing = this.get<T[]>(key) || [];
    existing.push(item);
    this.set(key, existing);
  }

  removeFromArray<T>(key: string, predicate: (item: T) => boolean): void {
    const existing = this.get<T[]>(key) || [];
    const filtered = existing.filter(item => !predicate(item));
    this.set(key, filtered);
  }

  updateInArray<T extends {id: string}>(key: string, item: T): void {
    const existing = this.get<T[]>(key) || [];
    const index = existing.findIndex(i => i.id === item.id);
    if (index !== -1) {
      existing[index] = item;
      this.set(key, existing);
    }
  }
}

export default LocalDB.getInstance();
