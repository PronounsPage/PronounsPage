const dbConnection = require('./db');
const fs = require('fs');
const SQL = require('sql-template-strings');

// quick and dirty workaround after switching to better-sqlite3
async function migrate() {
    const db = await dbConnection();
    const executed = (await db.all(`SELECT id FROM migrations`)).map(r => r.id);
    const migrationsPath = __dirname + '/../migrations';
    for (let file of fs.readdirSync(migrationsPath)) {
        let [, id, name] = file.match(/(\d\d\d)-([^.]+).sql/);
        id = parseInt(id);
        if (!executed.includes(id)) {
            console.log(`Executing ${id} (${name})`);
            const content = fs.readFileSync(migrationsPath + '/' + file).toString('utf-8');
            let up = '', inUp = false, down = '', inDown = false;
            for (let line of content.split('\n')) {
                if (line === '-- Up') {
                    inUp = true;
                    inDown = false;
                    continue;
                }
                if (line === '-- Down') {
                    inUp = false;
                    inDown = true;
                    continue;
                }
                if (inUp) {
                    up += line + '\n';
                }
                if (inDown) {
                    down += line + '\n';
                }
            }
            up = up.trim();
            down = down.trim();

            await db.get(up);
            await db.get(SQL`INSERT INTO migrations (id, name, up, down) VALUES (${id}, ${name}, ${up}, ${down})`);
        }
    }
    await db.close();
}

migrate();
