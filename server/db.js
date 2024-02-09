import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

const __dirname = new URL('.', import.meta.url).pathname;

export default (_) => sqlite.open({
    filename: `${__dirname}/../db.sqlite`,
    driver: sqlite3.Database,
});
