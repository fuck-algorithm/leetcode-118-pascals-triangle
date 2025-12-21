import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Language, StarCache } from '../types';

interface AppDB extends DBSchema {
  settings: {
    key: string;
    value: string | number;
  };
  cache: {
    key: string;
    value: StarCache;
  };
}

let db: IDBPDatabase<AppDB> | null = null;

async function getDB(): Promise<IDBPDatabase<AppDB>> {
  if (!db) {
    db = await openDB<AppDB>('pascals-triangle-db', 1, {
      upgrade(database) {
        if (!database.objectStoreNames.contains('settings')) {
          database.createObjectStore('settings');
        }
        if (!database.objectStoreNames.contains('cache')) {
          database.createObjectStore('cache');
        }
      },
    });
  }
  return db;
}

// 保存语言偏好
export async function saveLanguagePreference(language: Language): Promise<void> {
  const database = await getDB();
  await database.put('settings', language, 'language');
}

// 获取语言偏好
export async function getLanguagePreference(): Promise<Language | null> {
  const database = await getDB();
  const value = await database.get('settings', 'language');
  return value as Language | null;
}

// 保存播放速度
export async function savePlaybackSpeed(speed: number): Promise<void> {
  const database = await getDB();
  await database.put('settings', speed, 'playbackSpeed');
}

// 获取播放速度
export async function getPlaybackSpeed(): Promise<number | null> {
  const database = await getDB();
  const value = await database.get('settings', 'playbackSpeed');
  return value as number | null;
}

// 保存 GitHub Star 缓存
export async function saveStarCache(count: number): Promise<void> {
  const database = await getDB();
  const cache: StarCache = {
    count,
    timestamp: Date.now(),
  };
  await database.put('cache', cache, 'githubStars');
}

// 获取 GitHub Star 缓存
export async function getStarCache(): Promise<StarCache | null> {
  const database = await getDB();
  return await database.get('cache', 'githubStars') || null;
}

// 检查缓存是否有效（1小时内）
export function isCacheValid(cache: StarCache): boolean {
  const ONE_HOUR = 60 * 60 * 1000;
  return Date.now() - cache.timestamp < ONE_HOUR;
}
