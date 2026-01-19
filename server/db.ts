import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

import { rootDir } from './paths.ts';

export type SQLQuery = sqlite.ISqlite.SqlType;
export type MigrationParams = sqlite.IMigrate.MigrationParams;

export interface Database {
    get<T = any>(sql: SQLQuery, ...args: unknown[]): Promise<T | undefined>;
    each<T = any>(sql: SQLQuery, callback: (err: unknown, row: T) => void): Promise<number>;
    all<T = any>(sql: SQLQuery, ...args: unknown[]): Promise<T[]>;
    migrate(config?: MigrationParams): Promise<void>;
    close(): Promise<void>;
}

export default (): Promise<sqlite.Database> => sqlite.open({
    filename: `${rootDir}/db.sqlite`,
    driver: sqlite3.Database,
});
