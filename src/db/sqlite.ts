import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase() {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('telugupeople.db');
  await migrate();
  return db;
}

export async function migrate() {
  if (!db) await initDatabase();
  await db!.execAsync(`
    CREATE TABLE IF NOT EXISTS cached_articles (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      region TEXT,
      language TEXT,
      cached_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bookmarks (
      article_id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS read_history (
      article_id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      read_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_cached_articles_region ON cached_articles(region);
  `);
}

export async function cacheArticle(article: any, region: string, language: string) {
  if (!db) await initDatabase();
  await db!.runAsync(
    'INSERT OR REPLACE INTO cached_articles (id, data, region, language, cached_at) VALUES (?, ?, ?, ?, ?)',
    [article.id, JSON.stringify(article), region, language, Date.now()]
  );
}

export async function getCachedArticles(region: string, language: string, limit = 20): Promise<any[]> {
  if (!db) await initDatabase();
  const rows = await db!.getAllAsync(
    'SELECT data FROM cached_articles WHERE region = ? ORDER BY cached_at DESC LIMIT ?',
    [region, limit]
  );
  return rows.map((r: any) => JSON.parse(r.data));
}

export async function getCachedArticle(id: string): Promise<any | null> {
  if (!db) await initDatabase();
  const row = await db!.getFirstAsync('SELECT data FROM cached_articles WHERE id = ?', [id]);
  return row ? JSON.parse((row as any).data) : null;
}

export async function saveBookmark(article: any) {
  if (!db) await initDatabase();
  await db!.runAsync(
    'INSERT OR REPLACE INTO bookmarks (article_id, data, created_at) VALUES (?, ?, ?)',
    [article.id, JSON.stringify(article), Date.now()]
  );
}

export async function removeBookmark(id: string) {
  if (!db) await initDatabase();
  await db!.runAsync('DELETE FROM bookmarks WHERE article_id = ?', [id]);
}

export async function getBookmarks(): Promise<any[]> {
  if (!db) await initDatabase();
  const rows = await db!.getAllAsync('SELECT data FROM bookmarks ORDER BY created_at DESC');
  return rows.map((r: any) => JSON.parse(r.data));
}

export async function addToHistory(article: any) {
  if (!db) await initDatabase();
  await db!.runAsync(
    'INSERT OR REPLACE INTO read_history (article_id, data, read_at) VALUES (?, ?, ?)',
    [article.id, JSON.stringify(article), Date.now()]
  );
}

export async function getHistory(): Promise<any[]> {
  if (!db) await initDatabase();
  const rows = await db!.getAllAsync('SELECT data FROM read_history ORDER BY read_at DESC LIMIT 50');
  return rows.map((r: any) => JSON.parse(r.data));
}