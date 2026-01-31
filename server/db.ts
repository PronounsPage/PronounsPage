import * as Sentry from '@sentry/bun';
import type { StartSpanOptions } from '@sentry/types';
import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

import { env } from './env.ts';
import { rootDir } from './paths.ts';

export type SQLQuery = sqlite.ISqlite.SqlType;
export type MigrationParams = sqlite.IMigrate.MigrationParams;

export interface Database {
    get<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T | undefined>;
    each<T = unknown>(sql: SQLQuery, callback: (err: unknown, row: T) => void): Promise<number>;
    all<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T[]>;
    migrate(config?: MigrationParams): Promise<void>;
    close(): Promise<void>;
}

class LazyDatabase implements Database {
    db: sqlite.Database | null;
    isHttpServerContext: boolean;

    constructor(isHttpServerContext = false) {
        this.db = null;
        this.isHttpServerContext = isHttpServerContext;
    }

    async init(): Promise<sqlite.Database> {
        throw Error('Not implemented');
    }

    buildSpanOptions(sql: SQLQuery): StartSpanOptions {
        return {
            name: typeof sql === 'string' ? sql : sql.sql,
            op: 'db',
            attributes: {
                'db.system': 'sqlite',
            },
        };
    }

    async get<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T | undefined> {
        await this.init();
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.get(sql, ...args));
    }

    async each<T = unknown>(sql: SQLQuery, callback: (err: unknown, row: T) => void): Promise<number> {
        await this.init();
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.each(sql, callback));
    }

    async all<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T[]> {
        await this.init();
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.all(sql, ...args));
    }

    async exec(sql: SQLQuery, ...args: unknown[]): Promise<void> {
        await this.init();
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.exec(sql, ...args));
    }

    async migrate(config?: MigrationParams): Promise<void> {
        await this.init();
        return this.db!.migrate(config);
    }

    async close(): Promise<void> {
        if (this.db !== null) {
            try {
                const _conn = this.db;
                this.db = null;
                await _conn.close();
            } catch (error) {
                Sentry.captureException(error);
            }
        }
    }
}

export class MainDatabase extends LazyDatabase {
    override async init(): Promise<sqlite.Database> {
        this.db = await sqlite.open({
            filename: `${rootDir}/db.sqlite`,
            driver: sqlite3.Database,
        });

        // https://kerkour.com/sqlite-for-servers
        await this.db.get('PRAGMA journal_mode = WAL;');
        await this.db.get('PRAGMA busy_timeout = 5000;');
        await this.db.get('PRAGMA synchronous = NORMAL;');
        if (this.isHttpServerContext) {
            await this.db.get('PRAGMA cache_size = -4000;');
        }
        await this.db.get('PRAGMA foreign_keys = true;');
        await this.db.get('PRAGMA temp_store = memory;');

        return this.db;
    }
}

export class AuditDatabase extends LazyDatabase {
    override async init(): Promise<sqlite.Database> {
        this.db = await sqlite.open({
            filename: `${rootDir}/audit.sqlite`,
            driver: sqlite3.Database,
        });

        // we don't want to replicate the migration setup just for this, so a little workaround here.
        // it's already executed on live db, so only creating the table on dev
        if (env === 'development') {
            await this.db.exec(`
                CREATE TABLE IF NOT EXISTS audit_log
                (
                    id          TEXT NOT NULL PRIMARY KEY,
                    userId      TEXT,
                    username    TEXT,
                    aboutUserId TEXT NULL,
                    event       TEXT NOT NULL,
                    payload     BLOB NULL
                );
                CREATE INDEX IF NOT EXISTS "audit_log_userId" ON "audit_log" ("userId");
                CREATE INDEX IF NOT EXISTS "audit_log_username" ON "audit_log" ("username");
                CREATE INDEX IF NOT EXISTS "audit_log_aboutUserId" ON "audit_log" ("aboutUserId");
            `);
        }

        return this.db;
    }
}
