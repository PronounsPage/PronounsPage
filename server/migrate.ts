import { LazyDatabase } from './index.ts';

const __dirname = new URL('.', import.meta.url).pathname;

async function migrate(): Promise<void> {
    const db = new LazyDatabase();
    await db.migrate({ migrationsPath: `${__dirname}/../migrations` });
    await db.close();
}

await migrate();
