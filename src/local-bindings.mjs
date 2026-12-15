import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

function plainRow(row) {
  return row ? { ...row } : null;
}

export function crearD1DesdeNodeSqlite(dbPath = ':memory:') {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA foreign_keys = ON;');

  function makeStatement(sql, bound = []) {
    return {
      bind(...args) {
        return makeStatement(sql, args.map((v) => (v === undefined ? null : v)));
      },
      async all() {
        const stmt = sqlite.prepare(sql);
        const rows = stmt.all(...bound).map(plainRow);
        return { success: true, results: rows };
      },
      async first(colName = null) {
        const stmt = sqlite.prepare(sql);
        const row = plainRow(stmt.get(...bound));
        if (!row) return null;
        return colName ? row[colName] : row;
      },
      async run() {
        const stmt = sqlite.prepare(sql);
        const info = stmt.run(...bound);
        return {
          success: true,
          meta: {
            changes: info.changes,
            last_row_id: Number(info.lastInsertRowid || 0)
          }
        };
      }
    };
  }

  return {
    sqlite,
    prepare(sql) {
      return makeStatement(sql, []);
    },
    async exec(sql) {
      sqlite.exec(sql);
      return { count: 1 };
    },
    async batch(statements) {
      const results = [];
      for (const st of statements) {
        results.push(await st.run());
      }
      return results;
    }
  };
}

export function aplicarMigracionesLocales(d1, { conDatosPrueba = true, dirMigraciones = null } = {}) {
  const baseDir = dirMigraciones || path.resolve(process.cwd(), 'migrations');
  const schema = fs.readFileSync(path.join(baseDir, '0001_inicial.sql'), 'utf8');
  d1.sqlite.exec(schema);
  if (conDatosPrueba) {
    const seedPath = path.join(baseDir, '0002_datos_prueba.sql');
    if (fs.existsSync(seedPath)) {
      d1.sqlite.exec(fs.readFileSync(seedPath, 'utf8'));
    }
  }
}

export function crearR2Local(carpeta = null) {
  const mem = new Map();
  if (carpeta) {
    fs.mkdirSync(carpeta, { recursive: true });
  }

  return {
    async put(key, value, options = {}) {
      const bytes =
        value instanceof Uint8Array
          ? value
          : value instanceof ArrayBuffer
            ? new Uint8Array(value)
            : new TextEncoder().encode(String(value || ''));
      const meta = options.httpMetadata || { contentType: 'application/octet-stream' };
      mem.set(key, { bytes, httpMetadata: meta });
      if (carpeta) {
        const full = path.join(carpeta, key);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, bytes);
        fs.writeFileSync(full + '.meta.json', JSON.stringify(meta));
      }
      return { key, size: bytes.byteLength };
    },
    async get(key) {
      let entry = mem.get(key);
      if (!entry && carpeta) {
        const full = path.join(carpeta, key);
        if (fs.existsSync(full)) {
          const bytes = new Uint8Array(fs.readFileSync(full));
          let meta = { contentType: 'image/webp' };
          if (fs.existsSync(full + '.meta.json')) {
            try {
              meta = JSON.parse(fs.readFileSync(full + '.meta.json', 'utf8'));
            } catch {
              // ignore
            }
          }
          entry = { bytes, httpMetadata: meta };
          mem.set(key, entry);
        }
      }
      if (!entry) return null;
      return {
        key,
        size: entry.bytes.byteLength,
        httpMetadata: entry.httpMetadata,
        async arrayBuffer() {
          return entry.bytes.slice().buffer;
        }
      };
    },
    async delete(key) {
      mem.delete(key);
      if (carpeta) {
        const full = path.join(carpeta, key);
        if (fs.existsSync(full)) fs.unlinkSync(full);
        if (fs.existsSync(full + '.meta.json')) fs.unlinkSync(full + '.meta.json');
      }
    },
    async head(key) {
      const got = await this.get(key);
      return got ? { key, size: got.size, httpMetadata: got.httpMetadata } : null;
    },
    _keys() {
      return Array.from(mem.keys());
    }
  };
}

export function crearCacheMemoria() {
  const store = new Map();
  return {
    async match(reqOrUrl) {
      const key = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
      const entry = store.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt && Date.now() > entry.expiresAt) {
        store.delete(key);
        return undefined;
      }
      return entry.response.clone();
    },
    async put(reqOrUrl, response) {
      const key = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
      store.set(key, { response: response.clone(), expiresAt: Date.now() + 60000 });
    },
    async delete(reqOrUrl) {
      const key = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
      return store.delete(key);
    }
  };
}
