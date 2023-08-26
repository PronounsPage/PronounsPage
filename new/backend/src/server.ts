import fastify from "fastify";
import log from "#self/log";
import { getConfig } from "./config.js";

export async function startServer() {
    const config = getConfig();
    const instance = fastify({
        logger: log,
    });

    try {
        await instance.listen({
            host: config.http.host,
            port: config.http.port,
        });
    } catch (e) {
        instance.log.error(e);
        return;
    }
}
