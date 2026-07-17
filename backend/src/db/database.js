import initSqlJs from 'sql.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, '..', '..', 'data', 'scheduler.db');

let SQL = null;
let db = null;

class Statement {
  constructor(sqlDb, sql) {
    this.sqlDb = sqlDb;
    this.sql = sql;
    this._stmt = null;
  }

  _ensure() {
    if (!this._stmt) {
      this._stmt = this.sqlDb.prepare(this.sql);
    }
    return this._stmt;
  }

  _toObj(row) {
    if (!row) return undefined;
    const cols = this._stmt.getColumnNames();
    const obj = {};
    for (let i = 0; i < cols.length; i++) {
      obj[cols[i]] = row[i];
    }
    return obj;
  }

  get(...params) {
    const stmt = this._ensure();
    stmt.bind(params);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.reset();
      return row;
    }
    stmt.reset();
    return undefined;
  }

  all(...params) {
    const stmt = this._ensure();
    const results = [];
    stmt.bind(params);
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.reset();
    return results;
  }

  run(...params) {
    const stmt = this._ensure();
    stmt.bind(params);
    stmt.step();
    stmt.reset();
    return { changes: this.sqlDb.getRowsModified() };
  }

  free() {
    if (this._stmt) {
      this._stmt.free();
      this._stmt = null;
    }
  }
}

class Database {
  constructor(sqlDb) {
    this.sqlDb = sqlDb;
  }

  prepare(sql) {
    return new Statement(this.sqlDb, sql);
  }

  exec(sql) {
    this.sqlDb.exec(sql);
  }

  transaction(fn) {
    return (...args) => {
      this.sqlDb.exec('BEGIN');
      try {
        const result = fn(...args);
        this.sqlDb.exec('COMMIT');
        return result;
      } catch (e) {
        this.sqlDb.exec('ROLLBACK');
        throw e;
      }
    };
  }

  close() {
    this.sqlDb.close();
  }

  pragma(str) {
    const [key, val] = str.split('=');
    this.sqlDb.exec(`PRAGMA ${key}=${val}`);
  }
}

export async function initDbAsync() {
  if (db) return db;

  const dir = dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!SQL) {
    SQL = await initSqlJs();
  }

  let buffer = null;
  if (fs.existsSync(DB_PATH)) {
    buffer = fs.readFileSync(DB_PATH);
  }

  const sqlDb = new SQL.Database(buffer);
  db = new Database(sqlDb);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  saveInterval();
  return db;
}

let saveTimer = null;
function saveInterval() {
  if (saveTimer) clearInterval(saveTimer);
  saveTimer = setInterval(() => {
    if (db && db.sqlDb) {
      const data = db.sqlDb.export();
      const buf = Buffer.from(data);
      fs.writeFileSync(DB_PATH, buf);
    }
  }, 5000);
}

export function saveDb() {
  if (db && db.sqlDb) {
    const data = db.sqlDb.export();
    const buf = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buf);
  }
}

export function getDb() {
  if (!db) throw new Error('Database not initialized. Call initDbAsync() first.');
  return db;
}

export default { initDbAsync, getDb, saveDb };
