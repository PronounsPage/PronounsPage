import dbConnection from './db.js';

const __dirname = new URL('.', import.meta.url).pathname;

async function migrate() {
    const db = await dbConnection();
    await db.migrate({ migrationsPath: `${__dirname}/../migrations` });
    await db.close();
}

migrate();
