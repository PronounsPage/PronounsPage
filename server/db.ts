import type { StartSpanOptions } from '@sentry/core';
import * as Sentry from '@sentry/node';
import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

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

const dbConnection = (): Promise<sqlite.Database> => sqlite.open({
    filename: `${rootDir}/db.sqlite`,
    driver: sqlite3.Database,
});

export class LazyDatabase implements Database {
    db: Database | null;

    constructor() {
        this.db = null;
    }

    async init(): Promise<void> {
        if (this.db !== null) {
            return;
        }

        Sentry.addBreadcrumb({
            category: 'database',
            message: 'initialising sqlite connection',
            level: 'info',
            data: {
                stack: new Error().stack,
            },
        });

        this.db = await dbConnection();

        // https://kerkour.com/sqlite-for-servers
        await this.db.get('PRAGMA journal_mode = WAL;');
        await this.db.get('PRAGMA busy_timeout = 5000;');
        await this.db.get('PRAGMA synchronous = NORMAL;');
        await this.db.get('PRAGMA cache_size = 1000000000;');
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
        return Sentry.startSpan(this.buildSpanOptions(sql), () => this.db!.get(sql, ...args));
    }

    async each<T = unknown>(sql: SQLQuery, callback: (err: unknown, row: T) => void): Promise<number> {
        await this.init();
        return Sentry.startSpan(this.buildSpanOptions(sql), () => this.db!.each(sql, callback));
    }

    async all<T = unknown>(sql: SQLQuery, ...args: unknown[]): Promise<T[]> {
        await this.init();
        return Sentry.startSpan(this.buildSpanOptions(sql), () => this.db!.all(sql, ...args));
    }

    async migrate(config?: MigrationParams): Promise<void> {
        await this.init();
        return this.db!.migrate(config);
    }

    async close(): Promise<void> {
        if (this.db !== null) {
            try {
                Sentry.addBreadcrumb({
                    category: 'database',
                    message: 'closing sqlite connection – LazyDatabase',
                    level: 'info',
                    data: {
                        stack: new Error().stack,
                    },
                });
                await this.db.close();
                this.db = null;
            } catch (error) {
                Sentry.captureException(error);
            }
        }
    }
}
