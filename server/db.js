const { Pool } = require('better-sqlite-pool');
const { SQLStatement } = require('sql-template-strings')

var pool = new Pool(__dirname + '/../db.sqlite');

module.exports = async () => {
    const db = await pool.acquire();
    return {
        async _do_query(method, query) {
            const [q, v] = query instanceof SQLStatement ? [query.query, query.values] : [query, []];

            if (method === 'get' && !q.trim().startsWith('SELECT')) {
                method = 'run';
            }

            try {
                return await db.prepare(q)[method](...v);
            } catch (e) {
                console.error(e, q, v);
                throw e;
            }
        },
        async get(query) {
            return await this._do_query('get', query);
        },
        async all(query) {
            return await this._do_query('all', query);
        },
        close() {
            return db.release();
        }
    }
}
