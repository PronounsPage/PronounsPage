import { startServer } from "#self/server";
import { getConfig, validateConfig } from "#self/config";
import log from "#self/log";
import { exit } from "node:process";
import { getActiveLocaleDescriptions, loadLocaleDescriptions } from "./locales.js";

try {
    const validationError = validateConfig(getConfig());
    if (validationError != undefined) {
        log.error(`Configuration is invalid: ${validationError}`);
        exit(1);
    }
} catch (e) {
    log.error(`Could not validate configuration: ${e}`);
    exit(1);
}

try {
    const localeDescriptions = await loadLocaleDescriptions();
    const active = getActiveLocaleDescriptions();
    log.info(`${localeDescriptions.length} locale(s) are registered, of which ${active.length} are active`)
} catch (e) {
    log.error(`Could not load locales: ${e}`);
    exit(1);
}

await startServer();
