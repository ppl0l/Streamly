import mysql, { Pool } from 'mysql2/promise';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

type DbDriver = 'mysql' | 'sqlite';

let activeDriver: DbDriver = 'mysql';
let mysqlPool: Pool | null = null;
let sqliteDb: Database.Database | null = null;
let isConnected = false;

export async function getDbDriver(): Promise<DbDriver> {
  return activeDriver;
}

export async function initDatabase(retries = 2, delayMs = 1000): Promise<boolean> {

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`[DB] Connecting to MySQL at ${env.DB.HOST}:${env.DB.PORT} (Attempt ${attempt}/${retries})...`);

      const rootConn = await mysql.createConnection({
        host: env.DB.HOST,
        port: env.DB.PORT,
        user: env.DB.USER,
        password: env.DB.PASSWORD,
        connectTimeout: 2000,
      });

      await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${env.DB.NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
      await rootConn.end();

      mysqlPool = mysql.createPool({
        host: env.DB.HOST,
        port: env.DB.PORT,
        user: env.DB.USER,
        password: env.DB.PASSWORD,
        database: env.DB.NAME,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        multipleStatements: true,
      });

      const [test] = await mysqlPool.query('SELECT 1 + 1 AS res');
      console.log('[DB] Connected to MySQL in Docker container successfully!');


      await runMysqlMigrations(mysqlPool);

      activeDriver = 'mysql';
      isConnected = true;
      return true;
    } catch (err: any) {
      if (attempt === retries) {
        console.warn(`[DB] MySQL is not currently running (${err.message}).`);
        console.warn('[DB] To start MySQL container: "docker compose up -d"');
        console.log('[DB] Switching to embedded SQLite engine so the app works immediately out of the box!');
        initSqliteFallback();
        activeDriver = 'sqlite';
        isConnected = true;
        return true;
      }
      await new Promise((res) => setTimeout(res, delayMs));
    }
  }

  return false;
}

function initSqliteFallback() {
  const dbPath = path.resolve(process.cwd(), 'streamly_local.db');
  sqliteDb = new Database(dbPath);
  sqliteDb.pragma('journal_mode = WAL');
  sqliteDb.pragma('foreign_keys = ON');


  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT CHECK(role IN ('viewer', 'guest')) DEFAULT 'viewer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS genres (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      icon TEXT DEFAULT 'film'
    );

    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kinopoisk_id INTEGER NULL,
      imdb_id TEXT NULL,
      title TEXT NOT NULL,
      original_title TEXT,
      description TEXT,
      year INTEGER NOT NULL,
      duration_minutes INTEGER DEFAULT 0,
      type TEXT CHECK(type IN ('movie', 'series')) DEFAULT 'movie',
      poster_url TEXT NOT NULL,
      backdrop_url TEXT,
      video_url TEXT,
      trailer_url TEXT,
      rating REAL DEFAULT 0.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS movie_genres (
      movie_id INTEGER NOT NULL,
      genre_id INTEGER NOT NULL,
      PRIMARY KEY (movie_id, genre_id),
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS episodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      movie_id INTEGER NOT NULL,
      season_number INTEGER NOT NULL DEFAULT 1,
      episode_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 45,
      video_url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users_favorites (
      user_id INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, movie_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS watch_later (
      user_id INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, movie_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users_watched (
      user_id INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      watched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, movie_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS watch_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      episode_id INTEGER NULL,
      progress_seconds INTEGER DEFAULT 0,
      duration_seconds INTEGER DEFAULT 0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, movie_id, episode_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      FOREIGN KEY (episode_id) REFERENCES episodes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      movie_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 10),
      text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at DATETIME NOT NULL,
      used INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  console.log('[DB] Local SQLite fallback ready with complete schema.');
}

async function runMysqlMigrations(p: Pool) {
  try {
    const candidates = [
      path.resolve(process.cwd(), 'src/migrations/init.sql'),
      path.resolve(process.cwd(), 'dist/migrations/init.sql'),
      path.resolve(process.cwd(), 'server/src/migrations/init.sql'),
    ];
    const sqlPath = candidates.find((p) => fs.existsSync(p)) || candidates[0];
    if (fs.existsSync(sqlPath)) {
      const sql = fs.readFileSync(sqlPath, 'utf-8');
      await p.query(sql);
      console.log('[DB] MySQL schema migrations applied.');
    }
  } catch (err: any) {
    console.error('[DB] Migration error:', err.message);
  }
}


export async function query<T = any>(sql: string, params: any[] = []): Promise<[T, any]> {
  if (activeDriver === 'mysql' && mysqlPool) {
    return mysqlPool.query(sql, params) as any;
  }

  if (activeDriver === 'sqlite' && sqliteDb) {

    let adaptedSql = sql
      .replace(/NOW\(\)/gi, "datetime('now')")
      .replace(/INSERT IGNORE INTO/gi, "INSERT OR IGNORE INTO")
      .replace(/GROUP_CONCAT\(DISTINCT (.*?) SEPARATOR ', '\)/gi, "GROUP_CONCAT(DISTINCT $1)")
      .replace(/ON DUPLICATE KEY UPDATE.*$/gi, "");

    const isSelect = /^\s*SELECT/i.test(adaptedSql);
    const isInsert = /^\s*INSERT/i.test(adaptedSql);
    const isUpdateOrDelete = /^\s*(UPDATE|DELETE)/i.test(adaptedSql);


    if (sql.includes('ON DUPLICATE KEY UPDATE') && sql.includes('watch_history')) {
      const userId = params[0];
      const movieId = params[1];
      const episodeId = params[2];
      const progressSecs = params[3];
      const durationSecs = params[4];

      const existing = sqliteDb.prepare(
        'SELECT id FROM watch_history WHERE user_id = ? AND movie_id = ? AND (episode_id = ? OR (episode_id IS NULL AND ? IS NULL))'
      ).get(userId, movieId, episodeId, episodeId) as any;

      if (existing) {
        sqliteDb.prepare(
          "UPDATE watch_history SET progress_seconds = ?, duration_seconds = ?, updated_at = datetime('now') WHERE id = ?"
        ).run(progressSecs, durationSecs, existing.id);
        return [{ insertId: existing.id, affectedRows: 1 }, null] as any;
      } else {
        const info = sqliteDb.prepare(
          "INSERT INTO watch_history (user_id, movie_id, episode_id, progress_seconds, duration_seconds, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))"
        ).run(userId, movieId, episodeId, progressSecs, durationSecs);
        return [{ insertId: Number(info.lastInsertRowid), affectedRows: info.changes }, null] as any;
      }
    }

    try {
      const stmt = sqliteDb.prepare(adaptedSql);

      if (isSelect) {
        const rows = stmt.all(...params);
        return [rows, null] as any;
      } else {
        const info = stmt.run(...params);
        return [{ insertId: Number(info.lastInsertRowid), affectedRows: info.changes }, null] as any;
      }
    } catch (err: any) {
      console.error('[SQLite Query Error]:', err.message, 'SQL:', adaptedSql);
      throw err;
    }
  }

  throw new Error('No database driver connected');
}

export async function getDbPool(): Promise<Pool> {
  if (mysqlPool) return mysqlPool;

  return {
    query: (sql: string, params?: any[]) => query(sql, params || []),
  } as any;
}

export function isDbConnected(): boolean {
  return isConnected;
}
