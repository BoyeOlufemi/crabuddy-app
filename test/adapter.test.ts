import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { SQLiteAdapter } from '../src/config/adapter.ts';

/**
 * Integration tests against a real in-memory SQLite database. No external
 * service, no fixture file, no network. Exercises the IDatabase contract that
 * every feature service depends on.
 */
describe('SQLiteAdapter — IDatabase contract', () => {
    let db: SQLiteAdapter;

    before(async () => {
        db = new SQLiteAdapter(':memory:');
        await db.run(`CREATE TABLE user_tools (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            config TEXT,
            date_added TEXT
        )`);
    });

    test('run() inserts and query() reads the row back', async () => {
        await db.run(
            `INSERT INTO user_tools (id, name, type, config, date_added) VALUES (?, ?, ?, ?, ?)`,
            ['t1', 'BSA Calculator (Mosteller)', 'calculator', '{"unit":"m²"}', '2026-08-18T00:00:00.000Z']
        );
        const rows = await db.query(`SELECT * FROM user_tools WHERE id = ?`, ['t1']);
        assert.equal(rows.length, 1);
        assert.equal(rows[0].name, 'BSA Calculator (Mosteller)');
        assert.equal(JSON.parse(rows[0].config).unit, 'm²');
    });

    test('query() returns an empty array rather than null when nothing matches', async () => {
        const rows = await db.query(`SELECT * FROM user_tools WHERE id = ?`, ['nope']);
        assert.deepEqual(rows, []);
    });

    test('positional parameters are bound in order', async () => {
        await db.run(
            `INSERT INTO user_tools (id, name, type, config, date_added) VALUES (?, ?, ?, ?, ?)`,
            ['t2', 'second', 'reference', '{}', '2026-08-19T00:00:00.000Z']
        );
        const rows = await db.query(`SELECT name, type FROM user_tools WHERE id = ?`, ['t2']);
        assert.equal(rows[0].name, 'second');
        assert.equal(rows[0].type, 'reference');
    });

    test('parameters are bound, not interpolated — a quote in a value cannot break the statement', async () => {
        const hostile = `Robert'); DROP TABLE user_tools; --`;
        await db.run(
            `INSERT INTO user_tools (id, name, type, config, date_added) VALUES (?, ?, ?, ?, ?)`,
            ['t3', hostile, 'reference', '{}', '2026-08-19T00:00:00.000Z']
        );
        const rows = await db.query(`SELECT name FROM user_tools WHERE id = ?`, ['t3']);
        assert.equal(rows[0].name, hostile, 'value should round-trip verbatim');
        const all = await db.query(`SELECT COUNT(*) AS n FROM user_tools`);
        assert.equal(all[0].n, 3, 'table should still exist with all rows');
    });

    test('run() rejects on invalid SQL rather than resolving silently', async () => {
        await assert.rejects(() => db.run(`INSERT INTO does_not_exist (a) VALUES (?)`, [1]));
    });

    test('query() rejects on invalid SQL rather than returning an empty result', async () => {
        await assert.rejects(() => db.query(`SELECT * FROM does_not_exist`));
    });

    test('ORDER BY date_added DESC returns newest first, as getUserTools expects', async () => {
        const rows = await db.query(`SELECT id FROM user_tools ORDER BY date_added DESC`);
        assert.equal(rows[0].id, 't2', 'expected the later timestamp first');
    });
});

/**
 * DEFECT 4 — testability.
 * convertToPostgresParams() rewrites '?' placeholders to '$1, $2, ...' and is the
 * single most failure-prone function in the data layer: every feature service
 * writes '?' SQL, and on the Postgres path this rewrite is what makes it valid.
 * It is not exported from src/config/adapter.ts, so it cannot be unit-tested
 * without either a live Postgres or a one-line change to export it.
 *
 * Exporting it would let these cases be asserted directly:
 *   - 'WHERE a = ? AND b = ?'      -> 'WHERE a = $1 AND b = $2'
 *   - 'VALUES (?, ?, ?, ?, ?)'     -> 'VALUES ($1, $2, $3, $4, $5)'
 *   - a literal '?' inside a quoted string should NOT be renumbered  <-- likely bug
 */
describe('convertToPostgresParams — not reachable', () => {
    test('should be exported so the placeholder rewrite can be tested', { todo: true }, () => {
        assert.fail('convertToPostgresParams is module-private in src/config/adapter.ts');
    });
});
