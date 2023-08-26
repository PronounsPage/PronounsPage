import "dotenv/config";
import { identity } from "@pronounspage/common/util";

export enum Environment {
    DEVELOPMENT = "dev",
    PRODUCTION = "production",
}

export interface Config {
    environment: Environment;
    http: {
        baseUrl: string;
        host: string;
        port: number;
    };
}

function envVarOrDefault<T>(
    key: string,
    parse: (value: string) => T,
    defaultValue: T
): T;
function envVarOrDefault<T>(
    key: string,
    parse: (value: string) => T,
    defaultValue?: undefined
): T | undefined;
function envVarOrDefault<T>(
    key: string,
    parse: (value: string) => T,
    defaultValue: T | undefined = undefined
): T | undefined {
    const value = process.env[key];
    return value == null ? defaultValue : parse(String(value));
}
function envVarNotNull<T>(key: string, parse: (value: string) => T): T {
    const value = envVarOrDefault(key, parse);
    if (value === undefined) {
        throw new Error(`Environment variable ${key} is missing`);
    }
    return value;
}

function parseEnvironment(value: string): Environment {
    switch (value.toLowerCase()) {
        case "dev":
        case "development":
            return Environment.DEVELOPMENT;
        case "prod":
        case "production":
            return Environment.PRODUCTION;
        default:
            throw new Error(`"${value}" is not a valid environment`);
    }
}

export function loadConfigFromEnv(): Config {
    return {
        environment: envVarOrDefault(
            "ENVIRONMENT",
            parseEnvironment,
            Environment.DEVELOPMENT
        ),
        http: {
            baseUrl: envVarNotNull("HTTP_BASE_URL", identity),
            host: envVarOrDefault("HTTP_HOST", identity, "0.0.0.0"),
            port: envVarOrDefault("HTTP_PORT", parseInt, 4000),
        },
    };
}

let loadedConfig: Config | undefined = undefined;

export function getConfig() {
    if (loadedConfig == undefined) {
        loadedConfig = loadConfigFromEnv();
    }
    return loadedConfig;
}
