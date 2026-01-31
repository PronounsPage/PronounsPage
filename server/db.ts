import * as Sentry from '@sentry/bun';
import type { StartSpanOptions } from '@sentry/types';
import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

import { rootDir } from './paths.ts';

import { logBreadcrumb } from '#shared/debug.ts';

export type SQLQuery = sqlite.ISqlite.SqlType;
export type MigrationParams = sqlite.IMigrate.MigrationParams;

export interface Database {
    get<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T | undefined>;
    each<T = unknown>(sql: SQLQuery, callback: (err: unknown, row: T) => void): Promise<number>;
    all<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T[]>;
    migrate(config?: MigrationParams): Promise<void>;
    close(): Promise<void>;
}

const dbConnection = (): Promise<sqlite.Database> => sqlite.open({
    filename: `${rootDir}/db.sqlite`,
    driver: sqlite3.Database,
});

export class LazyDatabase implements Database {
    db: Database | null;
    isHttpServer: boolean;

    constructor(isHttpServer = false) {
        this.db = null;
        this.isHttpServer = isHttpServer;
    }

    async init(): Promise<void> {
        if (this.db !== null) {
            // try to recover from `SQLITE_MISUSE: Database handle is closed`
            try {
                await this.db.get('SELECT 1');
                return;
            } catch (error) {
                logBreadcrumb('db', 'main db re-opening !');
                Sentry.captureException(error);
            }
        }

        logBreadcrumb('db', 'main db – opening');

        this.db = await dbConnection();

        // https://kerkour.com/sqlite-for-servers
        await this.db.get('PRAGMA journal_mode = WAL;');
        await this.db.get('PRAGMA busy_timeout = 5000;');
        await this.db.get('PRAGMA synchronous = NORMAL;');
        if (this.isHttpServer) {
            await this.db.get('PRAGMA cache_size = -4000;');
        }
        await this.db.get('PRAGMA foreign_keys = true;');
        await this.db.get('PRAGMA temp_store = memory;');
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
        logBreadcrumb('db', 'main db – get');
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.get(sql, ...args));
    }

    async each<T = unknown>(sql: SQLQuery, callback: (err: unknown, row: T) => void): Promise<number> {
        await this.init();
        logBreadcrumb('db', 'main db – each');
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.each(sql, callback));
    }

    async all<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T[]> {
        await this.init();
        logBreadcrumb('db', 'main db – all');
        return Sentry.startSpan(this.buildSpanOptions(sql) as never, () => this.db!.all(sql, ...args));
    }

    async migrate(config?: MigrationParams): Promise<void> {
        await this.init();
        logBreadcrumb('db', 'main db – migrate');
        return this.db!.migrate(config);
    }

    async close(): Promise<void> {
        if (this.db !== null) {
            try {
                logBreadcrumb('db', 'main db – closing');
                const _conn = this.db;
                this.db = null;
                await _conn.close();
            } catch (error) {
                Sentry.captureException(error);
            }
        }
    }
}
