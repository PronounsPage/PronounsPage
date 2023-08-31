import { pino, LoggerOptions } from "pino";
import { getConfig, Environment } from "#self/config";

const loggerConfigurations = {
    [Environment.DEVELOPMENT]: {
        level: "debug",
        transport: {
            target: "pino-pretty",
            options: {
                translateTime: "HH:MM:ss Z",
                ignore: "pid,hostname",
            },
        },
    },
    [Environment.PRODUCTION]: {
        level: "info",
    },
} satisfies Record<Environment, LoggerOptions>;


let environment;
try {
    environment = getConfig().environment
} catch (e) {
    environment = Environment.DEVELOPMENT;
}
export const log = pino(loggerConfigurations[environment]);

export default log;
