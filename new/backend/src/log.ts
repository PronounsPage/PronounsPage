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

export const log = pino(loggerConfigurations[getConfig().environment]);

export default log;
